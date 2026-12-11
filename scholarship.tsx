import { createFileRoute } from "@tanstack/react-router";

import { ContentPage } from "@/components/dsai/ContentPage";
import { pageHead } from "@/lib/dsai-content";

export const Route = createFileRoute("/scholarship")({
  head: () => pageHead("/scholarship"),
  component: () => <ContentPage pageKey="/scholarship" />,
});
