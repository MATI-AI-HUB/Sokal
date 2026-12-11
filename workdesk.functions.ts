import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  canRequestWorkdeskReply,
  MAX_WORKDESK_PROMPT_CHARS,
  normalizeWorkdeskPrompt,
  WORKDESK_MAX_OUTPUT_TOKENS,
} from "@/lib/workdesk-policy";

type GatewayErrorConstructor = typeof import("@lovable.dev/ai-gateway").GatewayError;

const requestSchema = z.object({
  workspaceId: z.string().uuid(),
  prompt: z.string().max(MAX_WORKDESK_PROMPT_CHARS),
  acceptedUsage: z.boolean(),
});

export const generateWorkdeskReply = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => {
    const parsed = requestSchema.parse(input);
    const prompt = normalizeWorkdeskPrompt(parsed.prompt);
    if (!canRequestWorkdeskReply(prompt, parsed.acceptedUsage)) {
      throw new Error("A valid prompt and explicit usage consent are required.");
    }
    return { ...parsed, prompt };
  })
  .handler(async ({ data, context }) => {
    const releaseReservedQuestion = async () => {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error } = await supabaseAdmin.rpc("dsai_release_workdesk_question_for_user", {
        _user_id: context.userId,
      });
      if (error) console.error("DSAI Workdesk quota release failed", error.code);
    };

    const { data: workspace, error: workspaceError } = await context.supabase
      .from("workspaces")
      .select("id, title")
      .eq("id", data.workspaceId)
      .maybeSingle();

    if (workspaceError || !workspace) {
      return { ok: false as const, code: "workspace_unavailable" as const };
    }

    const { data: quotaRows, error: quotaError } = await context.supabase.rpc("dsai_reserve_workdesk_question");
    if (quotaError) {
      console.error("DSAI Workdesk quota check failed", quotaError.code);
      return { ok: false as const, code: "quota_unavailable" as const };
    }

    const quota = quotaRows?.[0];
    if (!quota) {
      return { ok: false as const, code: "quota_unavailable" as const };
    }
    if (!quota.allowed) {
      return {
        ok: false as const,
        code: "daily_limit" as const,
        usedToday: quota.used_today,
        dailyLimit: quota.daily_limit,
      };
    }

    const { data: recentMessages, error: historyError } = await context.supabase
      .from("workspace_messages")
      .select("role, content")
      .eq("workspace_id", data.workspaceId)
      .order("created_at", { ascending: false })
      .limit(12);

    if (historyError) {
      await releaseReservedQuestion();
      console.error("DSAI Workdesk history read failed", historyError.code);
      return { ok: false as const, code: "history_unavailable" as const };
    }

    const { data: userMessage, error: messageError } = await context.supabase
      .from("workspace_messages")
      .insert({ workspace_id: data.workspaceId, role: "user", content: data.prompt })
      .select("id, workspace_id, user_id, role, content, created_at")
      .single();

    if (messageError || !userMessage) {
      await releaseReservedQuestion();
      console.error("DSAI Workdesk message save failed", messageError?.code);
      return { ok: false as const, code: "message_unavailable" as const };
    }

    if (workspace.title === "Untitled work" || workspace.title === "নতুন আলাপ") {
      const nextTitle = data.prompt.slice(0, 54).trim();
      const { error: titleError } = await context.supabase
        .from("workspaces")
        .update({ title: nextTitle, updated_at: new Date().toISOString() })
        .eq("id", data.workspaceId);
      if (titleError) console.error("DSAI Workdesk title update failed", titleError.code);
    }

    const conversation = [
      ...(recentMessages ?? []).reverse().map((message) => `${message.role === "user" ? "User" : "Assistant"}: ${message.content}`),
      `User: ${data.prompt}`,
    ].join("\n\n");

    let responseText = "";
    let GatewayErrorClass: GatewayErrorConstructor | undefined;
    try {
      const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
      GatewayErrorClass = GatewayError;
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions: "You are DSAI, a Bengali-first, human-centred assistant. Reply in the language of the latest user message, favor Bengali when language is unclear. Be useful and concise. Acknowledge uncertainty. Never invent sources, claim you completed a real-world action, or replace qualified legal, medical, or financial advice. Keep the person in control of every decision.",
        input: conversation,
        max_output_tokens: WORKDESK_MAX_OUTPUT_TOKENS,
      });

      for await (const event of stream) {
        if (event.type === "response.output_text.delta" || event.type === "response.refusal.delta") {
          responseText += event.delta;
        }
      }

      if (!responseText.trim()) {
        return { ok: false as const, code: "empty_reply" as const, userMessage, usedToday: quota.used_today, dailyLimit: quota.daily_limit };
      }

      const { data: assistantMessage, error: assistantError } = await context.supabase
        .from("workspace_messages")
        .insert({ workspace_id: data.workspaceId, role: "assistant", content: responseText.trim() })
        .select("id, workspace_id, user_id, role, content, created_at")
        .single();

      if (assistantError || !assistantMessage) {
        console.error("DSAI Workdesk reply save failed", assistantError?.code);
        return {
          ok: false as const,
          code: "reply_not_saved" as const,
          userMessage,
          answer: responseText.trim(),
          usedToday: quota.used_today,
          dailyLimit: quota.daily_limit,
        };
      }

      const { error: touchError } = await context.supabase
        .from("workspaces")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", data.workspaceId);
      if (touchError) console.error("DSAI Workdesk activity update failed", touchError.code);

      return {
        ok: true as const,
        userMessage,
        assistantMessage,
        usedToday: quota.used_today,
        dailyLimit: quota.daily_limit,
      };
    } catch (error) {
      const gatewayError = GatewayErrorClass !== undefined && error instanceof GatewayErrorClass ? error : null;
      const errorState = gatewayError
        ? { code: gatewayError.code, httpStatus: gatewayError.httpStatus, outcome: gatewayError.outcome }
        : { type: "application_error" };
      console.error("DSAI Workdesk generation failed", errorState);

      if (gatewayError?.outcome === "not_started") {
        await context.supabase.from("workspace_messages").delete().eq("id", userMessage.id);
        await releaseReservedQuestion();
        return { ok: false as const, code: "not_started" as const };
      }

      return {
        ok: false as const,
        code: "outcome_unknown" as const,
        userMessage,
        usedToday: quota.used_today,
        dailyLimit: quota.daily_limit,
      };
    }
  });
