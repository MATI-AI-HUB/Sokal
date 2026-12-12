import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  canRequestWorkdeskReply,
  MAX_WORKDESK_PROMPT_CHARS,
  normalizeWorkdeskPrompt,
  WORKDESK_MAX_OUTPUT_TOKENS,
} from "@/lib/workdesk-policy";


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
      try {
        const geminiKey = process.env["GEMINI_API_KEY"];
        const groqKey = process.env["GROQ_API_KEY"];
        const openrouterKey = process.env["OPENROUTER_API_KEY"];

        let endpoint = "";
        let apiKey = "";
        let model = process.env["AI_MODEL"] || "";

        if (geminiKey) {
          endpoint = "https://googleapis.com";
          apiKey = geminiKey;
          model = model || "gemini-2.5-flash";
        } else if (groqKey) {
          endpoint = "https://groq.com";
          apiKey = groqKey;
          model = model || "llama-3.3-70b-versatile";
        } else if (openrouterKey) {
          endpoint = "https://openrouter.ai";
          apiKey = openrouterKey;
          model = model || "google/gemini-2.5-flash";
        } else {
          await context.supabase.from("workspace_messages").delete().eq("id", userMessage.id);
          await releaseReservedQuestion();
          return { ok: false as const, code: "not_started" as const };
        }

        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [{ role: "user", content: conversation }],
            stream: true,
          }),
        });

        if (!res.ok || !res.body) {
          const errText = await res.text();
          throw new Error(`AI Provider Error (${res.status}): ${errText}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const splitLines = buffer.split("\n");
          buffer = splitLines.pop() || "";
          for (const line of splitLines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:") || trimmed === "data: [DONE]") continue;
            try {
              const json = JSON.parse(trimmed.slice(5).trim());
              const delta = json.choices?.[0]?.delta?.content;
              if (delta) responseText += delta;
            } catch {}
          }
        }
      } catch (error) {
        console.error("DSAI Workdesk generation failed", error);
        return {
          ok: false as const,
          code: "outcome_unknown" as const,
          userMessage,
          usedToday: quota.used_today,
          dailyLimit: quota.daily_limit,
        };
      }

      const answer = responseText.trim();
      if (!answer) {
        return {
          ok: false as const,
          code: "empty_reply" as const,
          userMessage,
          usedToday: quota.used_today,
          dailyLimit: quota.daily_limit,
        };
      }

      const { data: assistantMessage, error: replyError } = await context.supabase
        .from("workspace_messages")
        .insert({
          workspace_id: data.workspaceId,
          user_id: userMessage.user_id,
          role: "assistant",
          content: answer,
        })
        .select("*")
        .single();

      if (replyError || !assistantMessage) {
        return {
          ok: false as const,
          code: "reply_not_saved" as const,
          answer,
          userMessage,
          usedToday: quota.used_today,
          dailyLimit: quota.daily_limit,
        };
      }

      await context.supabase
        .from("workspaces")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", data.workspaceId);

      return {
        ok: true as const,
        answer,
        userMessage,
        assistantMessage,
        usedToday: quota.used_today,
        dailyLimit: quota.daily_limit,
      };
    });