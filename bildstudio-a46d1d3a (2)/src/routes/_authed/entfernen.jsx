import { createFileRoute } from "@tanstack/react-router";
import RemoveStudio from "@/components/remove/RemoveStudio";

export const Route = createFileRoute("/_authed/entfernen")({
  head: () => ({ meta: [{ title: "Etwas entfernen – Bildstudio" }] }),
  component: RemoveStudio,
});