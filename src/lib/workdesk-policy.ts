export const MAX_WORKDESK_PROMPT_CHARS = 12_000;
export const WORKDESK_DAILY_QUESTION_LIMIT = 20;
export const WORKDESK_MAX_OUTPUT_TOKENS = 500;

export function normalizeWorkdeskPrompt(prompt: string) {
  return prompt.normalize("NFC").trim();
}

export function canRequestWorkdeskReply(prompt: string, acceptedUsage: boolean, usedToday = 0) {
  const normalized = normalizeWorkdeskPrompt(prompt);
  return acceptedUsage
    && usedToday < WORKDESK_DAILY_QUESTION_LIMIT
    && normalized.length >= 3
    && normalized.length <= MAX_WORKDESK_PROMPT_CHARS;
}
