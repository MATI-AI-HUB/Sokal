import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Bot, Plus, Send, UserRound } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { useCloudAuth } from "@/components/dsai/AuthProvider";
import { SiteShell } from "@/components/dsai/SiteShell";
import { useLanguage } from "@/components/dsai/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { type Tables } from "@/integrations/supabase/types";
import { generateWorkdeskReply } from "@/lib/workdesk.functions";
import {
  canRequestWorkdeskReply,
  MAX_WORKDESK_PROMPT_CHARS,
  normalizeWorkdeskPrompt,
  WORKDESK_DAILY_QUESTION_LIMIT,
  WORKDESK_MAX_OUTPUT_TOKENS,
} from "@/lib/workdesk-policy";

type Workspace = Tables<"workspaces">;
type WorkspaceMessage = Tables<"workspace_messages">;

export function WorkdeskPage() {
  const { user, loading: authLoading } = useCloudAuth();
  const { language } = useLanguage();
  const generateReply = useServerFn(generateWorkdeskReply);
  const isBn = language === "bn";
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<WorkspaceMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [acceptedUsage, setAcceptedUsage] = useState(false);
  const [usedToday, setUsedToday] = useState<number | null>(null);
  const [loadingWorkspaces, setLoadingWorkspaces] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const searchPrompt = new URLSearchParams(window.location.search).get("prompt");
    if (!searchPrompt) return;
    const normalized = normalizeWorkdeskPrompt(searchPrompt).slice(0, MAX_WORKDESK_PROMPT_CHARS);
    setDraft(normalized);
    if (!user) {
      try {
        sessionStorage.setItem("dsai:pending-workdesk-prompt", normalized);
      } catch {
        // The text remains in this page; no authentication token is stored here.
      }
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setWorkspaces([]);
      setActiveId(null);
      setMessages([]);
      setUsedToday(null);
      setLoadingWorkspaces(false);
      return;
    }

    let current = true;
    setLoadingWorkspaces(true);
    const loadWorkspaces = async () => {
      const { data, error } = await supabase
        .from("workspaces")
        .select("id, owner_id, title, created_at, updated_at")
        .order("updated_at", { ascending: false })
        .limit(30);

      if (!current) return;
      if (error) {
        setFeedback(isBn ? "সংরক্ষিত কাজ লোড করা যায়নি। আবার চেষ্টা করুন।" : "Saved work could not be loaded. Please try again.");
        setLoadingWorkspaces(false);
        return;
      }
      const rows = data ?? [];
      setWorkspaces(rows);
      setActiveId((existing) => existing && rows.some((row) => row.id === existing) ? existing : rows[0]?.id ?? null);
      setLoadingWorkspaces(false);
    };

    void loadWorkspaces();
    return () => { current = false; };
  }, [user, isBn]);

  useEffect(() => {
    if (!user || !activeId) {
      setMessages([]);
      setLoadingMessages(false);
      return;
    }

    let current = true;
    setLoadingMessages(true);
    const loadMessages = async () => {
      const { data, error } = await supabase
        .from("workspace_messages")
        .select("id, workspace_id, user_id, role, content, created_at")
        .eq("workspace_id", activeId)
        .order("created_at", { ascending: true })
        .limit(100);

      if (!current) return;
      if (error) {
        setFeedback(isBn ? "এই আলাপটি লোড করা যায়নি।" : "This conversation could not be loaded.");
      } else {
        setMessages(data ?? []);
      }
      setLoadingMessages(false);
    };

    void loadMessages();
    return () => { current = false; };
  }, [activeId, user, isBn]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  const createWorkspace = async () => {
    if (loadingWorkspaces || sending) return;
    setFeedback("");
    const { data, error } = await supabase
      .from("workspaces")
      .insert({ title: isBn ? "নতুন আলাপ" : "New conversation" })
      .select("id, owner_id, title, created_at, updated_at")
      .single();
    if (error || !data) {
      setFeedback(isBn ? "নতুন আলাপ তৈরি করা যায়নি।" : "A new conversation could not be created.");
      return;
    }
    setWorkspaces((current) => [data, ...current]);
    setActiveId(data.id);
    setMessages([]);
    setDraft("");
  };

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const prompt = normalizeWorkdeskPrompt(draft);
    if (!canRequestWorkdeskReply(prompt, acceptedUsage, usedToday ?? 0) || !user || sending || loadingWorkspaces) {
      setFeedback(!acceptedUsage
        ? (isBn ? "AI উত্তর চাইতে আগে ব্যবহার-সম্মতি দিন।" : "Confirm usage before requesting an AI reply.")
        : usedToday !== null && usedToday >= WORKDESK_DAILY_QUESTION_LIMIT
          ? (isBn ? "আজকের প্রশ্নসীমা পূর্ণ হয়েছে। Dhaka সময় রাত ১২টায় আবার চেষ্টা করুন।" : "Today's question limit is reached. Try again after midnight Dhaka time.")
          : (isBn ? "প্রশ্নটি ৩ থেকে ১২,০০০ অক্ষরের মধ্যে লিখুন।" : "Keep the prompt between 3 and 12,000 characters."));
      return;
    }

    setSending(true);
    setFeedback("");
    let targetId = activeId;
    let createdWorkspace: Workspace | null = null;

    try {
      if (!targetId) {
        const { data, error } = await supabase
          .from("workspaces")
          .insert({ title: isBn ? "নতুন আলাপ" : "New conversation" })
          .select("id, owner_id, title, created_at, updated_at")
          .single();
        if (error || !data) throw new Error("workspace_unavailable");
        createdWorkspace = data;
        targetId = data.id;
        setWorkspaces((current) => [data, ...current]);
      }

      const resolvedWorkspaceId = targetId;
      if (!resolvedWorkspaceId) throw new Error("workspace_unavailable");

      const result = await generateReply({
        data: { workspaceId: resolvedWorkspaceId, prompt, acceptedUsage },
      });

      if (createdWorkspace) setActiveId(createdWorkspace.id);
      if ("usedToday" in result) setUsedToday(result.usedToday);

      if (!result.ok) {
        if (result.code === "daily_limit") {
          setFeedback(isBn ? "আজকের ২০টি প্রশ্ন ব্যবহার হয়েছে। Dhaka সময় রাত ১২টায় আবার চেষ্টা করুন।" : "The 20-question daily limit has been reached. Try again after midnight Dhaka time.");
        } else if (result.code === "not_started") {
          setFeedback(isBn ? "অনুরোধটি AI সেবায় পৌঁছায়নি। নিরাপদে আবার চেষ্টা করতে পারেন।" : "The request did not reach the AI service. It is safe to try again.");
        } else if (result.code === "outcome_unknown" && result.userMessage) {
          setMessages((current) => [...current, result.userMessage]);
          setDraft("");
          setFeedback(isBn ? "উত্তর নিশ্চিত করা যায়নি। আবার পাঠানোর আগে আলাপটি দেখে নিন।" : "The reply could not be confirmed. Check the conversation before sending again.");
        } else if (result.code === "empty_reply") {
          setMessages((current) => [...current, result.userMessage]);
          setDraft("");
          setFeedback(isBn ? "উত্তর পাওয়া যায়নি। আবার পাঠানোর আগে আলাপটি দেখে নিন।" : "No reply was received. Check the conversation before sending again.");
        } else if (result.code === "reply_not_saved") {
          setMessages((current) => [
            ...current,
            result.userMessage,
            {
              id: `temporary-${Date.now()}`,
              workspace_id: resolvedWorkspaceId,
              user_id: user.id,
              role: "assistant",
              content: result.answer,
              created_at: new Date().toISOString(),
            },
          ]);
          setDraft("");
          setFeedback(isBn ? "উত্তর দেখানো হয়েছে, কিন্তু সংরক্ষণ নিশ্চিত হয়নি। আবার পাঠানোর আগে আলাপটি দেখে নিন।" : "The reply is shown, but saving was not confirmed. Check the conversation before sending again.");
        } else {
          setFeedback(isBn ? "এই অনুরোধটি সম্পন্ন হয়নি। আপনার লেখা রাখা হয়েছে—আবার চেষ্টা করুন।" : "This request did not finish. Your text is preserved; try again.");
        }
        return;
      }

      setMessages((current) => [...current, result.userMessage, result.assistantMessage]);
      setUsedToday(result.usedToday);
      setDraft("");
      setWorkspaces((current) => current.map((workspace) => workspace.id === resolvedWorkspaceId
        ? { ...workspace, title: workspace.title === "Untitled work" || workspace.title === "নতুন আলাপ" ? prompt.slice(0, 54).trim() : workspace.title, updated_at: new Date().toISOString() }
        : workspace));
    } catch {
      if (createdWorkspace) setActiveId(createdWorkspace.id);
      setFeedback(isBn ? "সংরক্ষিত অবস্থাটি যাচাই করা যায়নি। আবার পাঠানোর আগে আলাপটি দেখুন।" : "The saved state could not be confirmed. Check the conversation before sending again.");
    } finally {
      setSending(false);
    }
  };

  if (authLoading) {
    return <SiteShell><div className="loading-state" role="status">{isBn ? "লোড হচ্ছে…" : "Loading…"}</div></SiteShell>;
  }

  if (!user) {
    return (
      <SiteShell>
        <section className="workspace-signed-out">
          <p className="eyebrow">DSAI · {isBn ? "কাজের ডেস্ক" : "Workdesk"}</p>
          <h1>{isBn ? "আপনার কাজ সংরক্ষণ করতে লগইন করুন" : "Sign in to save your work"}</h1>
          <p>{isBn ? "যাচাইকৃত account দিয়ে ব্যক্তিগত conversation তৈরি করুন।" : "Use a confirmed account to create private conversations."}</p>
          <Link to="/auth/login" className="dsai-button dsai-button--primary">{isBn ? "লগইন করুন" : "Sign in"}</Link>
        </section>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <section className="workspace-intro">
        <div className="workspace-intro-inner">
          <p className="eyebrow">DSAI · {isBn ? "ব্যক্তিগত কর্মস্থল" : "Private workspace"}</p>
          <h1>{isBn ? "কাজের ডেস্ক" : "Workdesk"}</h1>
          <p>{isBn ? "প্রশ্ন করুন, উত্তর পর্যালোচনা করুন, সিদ্ধান্ত নিজের হাতে রাখুন।" : "Ask, review the reply, and keep the decision in your hands."}</p>
        </div>
      </section>
      <section className="workbench-wrap" aria-label={isBn ? "কাজের ডেস্ক" : "Workdesk"}>
        <div className="workbench">
          <aside className="workbench-sidebar">
            <div className="workbench-sidebar-top">
              <span className="workbench-sidebar-label">{isBn ? "আপনার আলাপ" : "Your conversations"}</span>
              <Button type="button" variant="outline" size="small" onClick={() => void createWorkspace()} disabled={loadingWorkspaces || sending} aria-label={isBn ? "নতুন আলাপ তৈরি করুন" : "Create a new conversation"} title={isBn ? "নতুন আলাপ তৈরি করুন" : "Create a new conversation"}>
                <Plus size={15} />{isBn ? "নতুন" : "New"}
              </Button>
            </div>
            {loadingWorkspaces ? <p className="inline-status">{isBn ? "লোড হচ্ছে…" : "Loading…"}</p> : null}
            {!loadingWorkspaces && workspaces.length === 0 ? <p className="inline-status">{isBn ? "এখনো কোনো আলাপ নেই" : "No conversations yet"}</p> : null}
            <div className="workspace-list" aria-label={isBn ? "সংরক্ষিত আলাপ" : "Saved conversations"}>
              {workspaces.map((workspace) => (
                <Button
                  key={workspace.id}
                  type="button"
                  variant="quiet"
                  className="workspace-list-button"
                  aria-current={activeId === workspace.id ? "page" : undefined}
                  disabled={sending || loadingWorkspaces}
                  onClick={() => { setActiveId(workspace.id); setFeedback(""); }}
                  title={workspace.title}
                >
                  <span>{workspace.title}</span>
                </Button>
              ))}
            </div>
          </aside>

          <div className="workbench-main">
            <div className="conversation-scroll" aria-live="polite" aria-label={isBn ? "আলাপের বার্তা" : "Conversation messages"}>
              {loadingMessages ? <div className="loading-state">{isBn ? "আলাপ লোড হচ্ছে…" : "Loading conversation…"}</div> : null}
              {!loadingMessages && messages.length === 0 ? (
                <div className="conversation-empty">
                  <h2>{isBn ? "কোন কাজটি আগে গুছাবেন?" : "What would you like to work through?"}</h2>
                  <p>{isBn ? "একটি প্রশ্ন লিখুন। উত্তর এলে গুরুত্বপূর্ণ তথ্য যাচাই করে নিন।" : "Write a question. Review important details when the reply arrives."}</p>
                  <div className="suggestion-list">
                    {[
                      isBn ? "এই নোটিশটি সহজ করে বুঝিয়ে দিন" : "Explain this notice in plain language",
                      isBn ? "একটি ভদ্র ইমেইলের খসড়া লিখুন" : "Draft a courteous email reply",
                      isBn ? "কাজটি ধাপে ভাগ করে দিন" : "Break this task into steps",
                    ].map((suggestion) => (
                      <Button key={suggestion} type="button" variant="outline" size="small" className="suggestion-button" onClick={() => setDraft(suggestion)}>
                        {suggestion}
                      </Button>
                    ))}
                  </div>
                </div>
              ) : null}
              {messages.map((message) => (
                <article key={message.id} className={`message-row ${message.role === "user" ? "message-row--user" : ""}`}>
                  <span className="message-avatar" aria-hidden="true">{message.role === "user" ? <UserRound size={16} /> : <Bot size={16} />}</span>
                  <div className="message-bubble">{message.content}</div>
                </article>
              ))}
              {sending ? <div className="message-row"><span className="message-avatar" aria-hidden="true"><Bot size={16} /></span><div className="message-bubble" role="status">{isBn ? "উত্তর তৈরি হচ্ছে…" : "Preparing a reply…"}</div></div> : null}
              <div ref={messageEndRef} />
            </div>

            <div className="composer-wrap">
              {feedback ? <p className="workspace-feedback" role="status">{feedback}</p> : null}
              <form className="composer-form" onSubmit={(event) => void handleSend(event)}>
                <Textarea
                  className="composer-textarea"
                  aria-label={isBn ? "আপনার প্রশ্ন" : "Your question"}
                  placeholder={isBn ? "আপনার প্রশ্ন লিখুন…" : "Write your question…"}
                  value={draft}
                  maxLength={MAX_WORKDESK_PROMPT_CHARS}
                  onChange={(event) => setDraft(event.target.value)}
                  disabled={sending || loadingWorkspaces}
                />
                <div className="composer-actions">
                  <Button type="submit" disabled={sending || loadingWorkspaces || !canRequestWorkdeskReply(draft, acceptedUsage, usedToday ?? 0)}>
                    <Send size={15} />{sending ? (isBn ? "অপেক্ষা করুন" : "Working") : (isBn ? "পাঠান" : "Send")}
                  </Button>
                </div>
              </form>
              <label className="usage-consent">
                <input type="checkbox" checked={acceptedUsage} onChange={(event) => setAcceptedUsage(event.target.checked)} />
                <span>
                  {isBn
                    ? `AI উত্তর তৈরি করতে hosted service ব্যবহার হতে পারে। সম্মতি ছাড়া অনুরোধ পাঠানো হয় না। দৈনিক সীমা ${WORKDESK_DAILY_QUESTION_LIMIT}টি প্রশ্ন; সর্বোচ্চ ${WORKDESK_MAX_OUTPUT_TOKENS} output tokens।`
                    : `AI replies use the hosted service and may use workspace usage. Requests are not sent without consent. Daily limit: ${WORKDESK_DAILY_QUESTION_LIMIT} questions; up to ${WORKDESK_MAX_OUTPUT_TOKENS} output tokens.`}
                </span>
              </label>
              <p className="workspace-status">
                {usedToday === null
                  ? (isBn ? `দৈনিক সীমা ${WORKDESK_DAILY_QUESTION_LIMIT}টি প্রশ্ন · ${draft.length}/${MAX_WORKDESK_PROMPT_CHARS}` : `Daily limit ${WORKDESK_DAILY_QUESTION_LIMIT} questions · ${draft.length}/${MAX_WORKDESK_PROMPT_CHARS}`)
                  : (isBn ? `আজ ব্যবহার: ${usedToday}/${WORKDESK_DAILY_QUESTION_LIMIT} · ${draft.length}/${MAX_WORKDESK_PROMPT_CHARS}` : `Used today: ${usedToday}/${WORKDESK_DAILY_QUESTION_LIMIT} · ${draft.length}/${MAX_WORKDESK_PROMPT_CHARS}`)}
              </p>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
