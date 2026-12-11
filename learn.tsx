import { createFileRoute } from "@tanstack/react-router";

import { ContentPage } from "@/components/dsai/ContentPage";
import { pageHead } from "@/lib/dsai-content";

export const Route = createFileRoute("/learn")({
  head: () => pageHead("/learn"),
  component: () => <ContentPage pageKey="/learn" />,
});
