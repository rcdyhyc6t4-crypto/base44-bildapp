import { createFileRoute } from "@tanstack/react-router";
import PromptListStudio from "@/components/promptlist/PromptListStudio";

export const Route = createFileRoute("/_authed/promptliste")({
  head: () => ({ meta: [{ title: "Prompt-Liste – Bildstudio" }] }),
  component: PromptListPage,
});

function PromptListPage() {
  return <PromptListStudio />;
}