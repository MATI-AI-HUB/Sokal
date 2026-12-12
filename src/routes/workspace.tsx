import { createFileRoute } from "@tanstack/react-router";

import { WorkdeskPage } from "@/components/dsai/WorkdeskPage";

export const Route = createFileRoute("/workspace")({
  head: () => ({
    meta: [
      { title: "কাজের ডেস্ক | DSAI" },
      { name: "description", content: "DSAI Workdesk-এ ব্যক্তিগত আলাপ, খসড়া এবং পরবর্তী কাজ গুছিয়ে নিন।" },
      { property: "og:title", content: "কাজের ডেস্ক | DSAI" },
      { property: "og:description", content: "DSAI Workdesk-এ ব্যক্তিগত আলাপ, খসড়া এবং পরবর্তী কাজ গুছিয়ে নিন।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: WorkdeskPage,
});
