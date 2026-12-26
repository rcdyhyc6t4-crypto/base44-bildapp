// src/routes/_authed/promptstudio.jsx
import { createFileRoute } from "@tanstack/react-router";
import PromptStudio from "@/components/scene/PromptStudio";

export const Route = createFileRoute("/_authed/promptstudio")({
  head: () => ({ meta: [{ title: "Prompt-Werkstatt – Bildstudio" }] }),
  component: PromptStudio,
});
