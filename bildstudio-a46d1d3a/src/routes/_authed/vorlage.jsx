import { createFileRoute } from "@tanstack/react-router";
import RecreateStudio from "@/components/scene/RecreateStudio";

export const Route = createFileRoute("/_authed/vorlage")({
  head: () => ({ meta: [{ title: "Vorlage nachstellen – Bildstudio" }] }),
  component: RecreateStudio,
});