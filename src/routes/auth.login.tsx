import { createFileRoute } from "@tanstack/react-router";

import { AuthPage } from "@/components/dsai/AuthPage";

export const Route = createFileRoute("/auth/login")({
  head: () => ({
    meta: [
      { title: "লগইন | DSAI" },
      { name: "description", content: "ইমেইল, Google বা Lovable দিয়ে DSAI-তে লগইন করুন।" },
      { property: "og:title", content: "লগইন | DSAI" },
      { property: "og:description", content: "ইমেইল, Google বা Lovable দিয়ে DSAI-তে লগইন করুন।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  return <AuthPage initialMode="login" />;
}
