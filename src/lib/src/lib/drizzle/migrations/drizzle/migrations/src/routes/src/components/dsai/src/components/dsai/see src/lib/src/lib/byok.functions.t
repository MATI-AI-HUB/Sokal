import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const byokRequestSchema = z.object({
  provider: z.enum(["openrouter", "openai", "gemini", "anthropic", "groq", "deepseek"]),
  model: z.string().min(1),
  apiKey: z.string().min(10), // User's private key passed for the request
  systemPrompt: z.string().optional(),
  userPrompt: z.string().min(1).max(20000),
  temperature: z.number().min(0).max(2).default(0.7),
  maxTokens: z.number().min(50).max(4096).default(1000),
});

export const executeByokPromptTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => byokRequestSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { provider, model, apiKey, systemPrompt, userPrompt, temperature, maxTokens } = data;

    // Dispatch to provider-specific dispatcher
    switch (provider) {
      case "openrouter":
      case "openai":
      case "groq":
      case "deepseek": {
        const baseUrl =
          provider === "openrouter" ? "https://openrouter.ai/api/v1/chat/completions" :
          provider === "groq" ? "https://api.groq.com/openai/v1/chat/completions" :
          provider === "deepseek" ? "https://api.deepseek.com/chat/completions" :
          "https://api.openai.com/v1/chat/completions";

        const response = await fetch(baseUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`,
            ...(provider === "openrouter" ? { "HTTP-Referer": "https://dsai.app", "X-Title": "DSAI Workdesk" } : {}),
          },
          body: JSON.stringify({
            model,
            messages: [
              ...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []),
              { role: "user", content: userPrompt },
            ],
            temperature,
            max_tokens: maxTokens,
          }),
        });

        if (!response.ok) {
          const errBody = await response.text();
          throw new Error(`${provider} error (${response.status}): ${errBody}`);
        }

        const json = await response.json();
        return {
          success: true,
          provider,
          model,
          output: json.choices?.[0]?.message?.content ?? "",
        };
      }

      case "anthropic": {
        const response = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model,
            system: systemPrompt,
            messages: [{ role: "user", content: userPrompt }],
            max_tokens: maxTokens,
            temperature,
          }),
        });

        if (!response.ok) {
          const errBody = await response.text();
          throw new Error(`Anthropic error (${response.status}): ${errBody}`);
        }

        const json = await response.json();
        return {
          success: true,
          provider,
          model,
          output: json.content?.[0]?.text ?? "",
        };
      }

      case "gemini": {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: userPrompt }] }],
            systemInstruction: systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined,
            generationConfig: { maxOutputTokens: maxTokens, temperature },
          }),
        });

        if (!response.ok) {
          const errBody = await response.text();
          throw new Error(`Gemini error (${response.status}): ${errBody}`);
        }

        const json = await response.json();
        return {
          success: true,
          provider,
          model,
          output: json.candidates?.[0]?.content?.parts?.[0]?.text ?? "",
        };
      }
    }
  });
