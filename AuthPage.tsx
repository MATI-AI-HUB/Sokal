import { Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { useCloudAuth } from "@/components/dsai/AuthProvider";
import { SiteShell } from "@/components/dsai/SiteShell";
import { useLanguage } from "@/components/dsai/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";

type AuthMode = "login" | "signup" | "reset" | "new-password";

function getPendingPrompt() {
  try {
    const prompt = sessionStorage.getItem("dsai:pending-workdesk-prompt");
    sessionStorage.removeItem("dsai:pending-workdesk-prompt");
    return prompt;
  } catch {
    return null;
  }
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className="auth-google-mark">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

export function AuthPage({ initialMode }: { initialMode: Exclude<AuthMode, "reset" | "new-password"> }) {
  const { language } = useLanguage();
  const { user, loading } = useCloudAuth();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState("");
  const [confirmationNeeded, setConfirmationNeeded] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const isBn = language === "bn";

  useEffect(() => {
    const queryType = new URLSearchParams(window.location.search).get("type");
    const hashType = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("type");
    if (queryType === "recovery" || hashType === "recovery") {
      setMode("new-password");
      setFeedback(isBn ? "নতুন পাসওয়ার্ড লিখুন।" : "Choose a new password.");
    }
  }, [isBn]);

  const goToWorkspace = useCallback(async () => {
    const pendingPrompt = getPendingPrompt();
    if (pendingPrompt) {
      window.location.assign(`/workspace?prompt=${encodeURIComponent(pendingPrompt)}`);
      return;
    }
    await navigate({ to: "/workspace" });
  }, [navigate]);

  useEffect(() => {
    if (user && mode !== "new-password") void goToWorkspace();
  }, [goToWorkspace, mode, user]);

  const handleSocialSignIn = async (provider: "google" | "lovable") => {
    setBusy(true);
    setFeedback("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: new URL("/auth/login", window.location.origin).toString(),
      });
      if (result.error) throw result.error;
      if (result.redirected) return;
      await goToWorkspace();
    } catch {
      setFeedback(isBn ? "সাইন-ইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।" : "Sign-in could not be completed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setFeedback("");
    setConfirmationNeeded(false);
    const cleanEmail = email.trim().toLowerCase();

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: new URL("/auth/login", window.location.origin).toString(),
            data: { full_name: name.trim() },
          },
        });
        if (error) throw error;
        if (!data.session) {
          setConfirmationNeeded(true);
          setFeedback(isBn ? "আপনার ইমেইলে যাচাইকরণ লিংক পাঠানো হয়েছে। লিংক খুলে তারপর লগইন করুন।" : "A confirmation link was sent to your email. Open it before signing in.");
        } else {
          await goToWorkspace();
        }
      } else if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: new URL("/auth/login", window.location.origin).toString(),
        });
        if (error) throw error;
        setFeedback(isBn ? "পাসওয়ার্ড বদলানোর লিংক আপনার ইমেইলে পাঠানো হয়েছে।" : "A password reset link was sent to your email.");
      } else if (mode === "new-password") {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setFeedback(isBn ? "পাসওয়ার্ড বদলানো হয়েছে।" : "Your password has been updated.");
        await goToWorkspace();
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;
        await goToWorkspace();
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Authentication failed";
      const normalized = message.toLowerCase();
      const translated = normalized.includes("invalid login credentials")
        ? (isBn ? "ইমেইল বা পাসওয়ার্ড মিলছে না।" : "Email or password did not match.")
        : normalized.includes("email not confirmed")
          ? (isBn ? "লগইন করার আগে ইমেইল যাচাই করুন।" : "Confirm your email before signing in.")
          : normalized.includes("already registered")
            ? (isBn ? "এই ইমেইলে account আছে। লগইন করুন।" : "An account already uses this email. Sign in instead.")
            : (isBn ? "অনুরোধটি সম্পন্ন হয়নি। তথ্য দেখে আবার চেষ্টা করুন।" : "That request could not be completed. Check the details and try again.");
      if (normalized.includes("email not confirmed")) setConfirmationNeeded(true);
      setFeedback(translated);
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setBusy(true);
    setFeedback("");
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim().toLowerCase(),
        options: { emailRedirectTo: new URL("/auth/login", window.location.origin).toString() },
      });
      if (error) throw error;
      setFeedback(isBn ? "নতুন যাচাইকরণ লিংক পাঠানো হয়েছে।" : "A new confirmation link was sent.");
    } catch {
      setFeedback(isBn ? "লিংক পাঠানো যায়নি। ইমেইল ঠিকানা দেখে আবার চেষ্টা করুন।" : "The link could not be sent. Check the email address and try again.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <SiteShell><div className="loading-state" role="status">{isBn ? "লোড হচ্ছে…" : "Loading…"}</div></SiteShell>;
  }

  if (user && mode !== "new-password") {
    return (
      <SiteShell>
        <div className="auth-wrap">
          <section className="auth-panel">
            <h1>{isBn ? "আপনি লগইন করেছেন" : "You are signed in"}</h1>
            <p>{isBn ? "আপনার কাজের ডেস্কে এগিয়ে যান।" : "Continue to your Workdesk."}</p>
            <Link to="/workspace" className="dsai-button dsai-button--primary">{isBn ? "কাজের ডেস্ক খুলুন" : "Open Workdesk"}</Link>
          </section>
        </div>
      </SiteShell>
    );
  }

  const heading = mode === "signup"
    ? (isBn ? "নতুন account তৈরি করুন" : "Create an account")
      : mode === "reset"
      ? (isBn ? "পাসওয়ার্ড পুনরুদ্ধার" : "Reset your password")
        : mode === "new-password"
          ? (isBn ? "নতুন পাসওয়ার্ড সেট করুন" : "Set a new password")
          : (isBn ? "আপনার account-এ লগইন করুন" : "Sign in to your account");
  const description = mode === "signup"
    ? (isBn ? "ইমেইল, Google বা Lovable দিয়ে account তৈরি করে Workdesk-এ কাজ সংরক্ষণ করুন।" : "Create an account with email, Google, or Lovable to save work in the Workdesk.")
      : mode === "reset"
      ? (isBn ? "পাসওয়ার্ড বদলানোর জন্য ইমেইলে একটি নিরাপদ লিংক পাঠাব।" : "We will email you a secure password reset link.")
        : mode === "new-password"
          ? (isBn ? "আপনার account-এর জন্য নতুন পাসওয়ার্ড বেছে নিন।" : "Choose a new password for your account.")
          : (isBn ? "ইমেইল, Google বা Lovable দিয়ে আপনার account-এ সাইন ইন করুন।" : "Sign in to your account with email, Google, or Lovable.");

  return (
    <SiteShell>
      <div className="auth-wrap">
        <section className="auth-panel" aria-labelledby="auth-title">
          <p className="eyebrow">DSAI · {isBn ? "আপনার কাজ" : "Your work"}</p>
          <h1 id="auth-title">{heading}</h1>
          <p>{description}</p>
          {mode === "login" || mode === "signup" ? (
            <>
              <div className="auth-provider-stack" role="group" aria-label={isBn ? "দ্রুত সাইন-ইন" : "Quick sign-in"}>
                <Button type="button" variant="outline" className="auth-provider-button auth-provider-button--google" disabled={busy} onClick={() => void handleSocialSignIn("google")}>
                  <GoogleMark />
                  {isBn ? "Google দিয়ে চালিয়ে যান" : "Continue with Google"}
                </Button>
                <Button type="button" variant="outline" className="auth-provider-button" disabled={busy} onClick={() => void handleSocialSignIn("lovable")}>
                  <LovableMark className="auth-lovable-mark" />
                  {isBn ? "Lovable দিয়ে চালিয়ে যান" : "Continue with Lovable"}
                </Button>
              </div>
              <div className="auth-form-divider" aria-hidden="true">
                <span>{isBn ? "অথবা ইমেইল দিয়ে" : "or continue with email"}</span>
              </div>
            </>
          ) : null}
          <form className="form-stack" onSubmit={(event) => void handleSubmit(event)}>
            {mode === "signup" ? (
              <div className="form-field">
                <label htmlFor="display-name">{isBn ? "আপনার নাম" : "Your name"}</label>
                <Input id="display-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required />
              </div>
            ) : null}
            {mode !== "new-password" ? (
              <div className="form-field">
                <label htmlFor="email">{isBn ? "ইমেইল" : "Email"}</label>
                <Input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </div>
            ) : null}
            {mode !== "reset" ? (
              <div className="form-field">
                <label htmlFor="password">{isBn ? "পাসওয়ার্ড" : "Password"}</label>
                <Input
                  id="password"
                  type="password"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  {...(mode === "signup" ? { minLength: 8 } : {})}
                />
              </div>
            ) : null}
            {feedback ? <p className="auth-feedback" role="status">{feedback}</p> : null}
            <Button type="submit" disabled={busy}>
              {busy
                ? (isBn ? "অপেক্ষা করুন…" : "Please wait…")
                : mode === "signup"
                  ? (isBn ? "account তৈরি করুন" : "Create account")
                  : mode === "reset"
                    ? (isBn ? "পুনরুদ্ধার লিংক পাঠান" : "Send reset link")
                    : mode === "new-password"
                      ? (isBn ? "পাসওয়ার্ড সংরক্ষণ করুন" : "Save password")
                      : (isBn ? "লগইন" : "Sign in")}
            </Button>
            {confirmationNeeded ? (
              <Button type="button" variant="quiet" disabled={busy} onClick={() => void handleResend()}>
                {isBn ? "যাচাইকরণ ইমেইল আবার পাঠান" : "Resend confirmation email"}
              </Button>
            ) : null}
          </form>
          <div className="auth-links">
            {mode === "signup" ? (
              <Link to="/auth/login" className="text-link">{isBn ? "আগে থেকেই account আছে? লগইন" : "Already have an account? Sign in"}</Link>
            ) : mode === "reset" || mode === "new-password" ? (
              <button type="button" className="text-link" onClick={() => { setMode("login"); setFeedback(""); }}>
                {isBn ? "লগইনে ফিরুন" : "Back to sign in"}
              </button>
            ) : (
              <>
                <Link to="/auth/signup" className="text-link">{isBn ? "নতুন account তৈরি করুন" : "Create an account"}</Link>
                <button type="button" className="text-link" onClick={() => { setMode("reset"); setFeedback(""); }}>
                  {isBn ? "পাসওয়ার্ড ভুলে গেছেন?" : "Forgot password?"}
                </button>
              </>
            )}
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
