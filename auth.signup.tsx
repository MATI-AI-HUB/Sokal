import { createFileRoute } from "@tanstack/react-router";

import { AuthPage } from "@/components/dsai/AuthPage";

export const Route = createFileRoute("/auth/signup")({
  head: () => ({
    meta: [
      { title: "নতুন account | DSAI" },
      { name: "description", content: "ইমেইল, Google বা Lovable দিয়ে DSAI account তৈরি করুন।" },
      { property: "og:title", content: "নতুন account | DSAI" },
      { property: "og:description", content: "ইমেইল, Google বা Lovable দিয়ে DSAI account তৈরি করুন।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SignupPage,
});

function SignupPage() {
  return <AuthPage initialMode="signup" />;
}
