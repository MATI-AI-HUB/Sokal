import { createFileRoute } from "@tanstack/react-router";

import { ContentPage } from "@/components/dsai/ContentPage";
import { pageHead } from "@/lib/dsai-content";

export const Route = createFileRoute("/ai-hub")({
  head: () => pageHead("/ai-hub"),
  component: () => <ContentPage pageKey="/ai-hub" />,
});
