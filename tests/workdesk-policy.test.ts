import { describe, expect, it } from "vitest";

import {
  canRequestWorkdeskReply,
  MAX_WORKDESK_PROMPT_CHARS,
  WORKDESK_DAILY_QUESTION_LIMIT,
  WORKDESK_MAX_OUTPUT_TOKENS,
} from "@/lib/workdesk-policy";

describe("Workdesk assistant request rules", () => {
  it("requires explicit usage consent before requesting an AI reply", () => {
    expect(canRequestWorkdeskReply("Summarize this notice", false)).toBe(false);
    expect(canRequestWorkdeskReply("Summarize this notice", true)).toBe(true);
  });

  it("keeps the source prompt range from 3 to 12,000 characters", () => {
    expect(canRequestWorkdeskReply("  abc  ", true)).toBe(true);
    expect(canRequestWorkdeskReply("ab", true)).toBe(false);
    expect(canRequestWorkdeskReply("a".repeat(MAX_WORKDESK_PROMPT_CHARS), true)).toBe(true);
    expect(canRequestWorkdeskReply("a".repeat(MAX_WORKDESK_PROMPT_CHARS + 1), true)).toBe(false);
  });

  it("preserves the source daily question and response limits", () => {
    expect(WORKDESK_DAILY_QUESTION_LIMIT).toBe(20);
    expect(WORKDESK_MAX_OUTPUT_TOKENS).toBe(500);
    expect(canRequestWorkdeskReply("Please summarize this", true, 19)).toBe(true);
    expect(canRequestWorkdeskReply("Please summarize this", true, 20)).toBe(false);
  });
});
