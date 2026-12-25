import { createFileRoute } from "@tanstack/react-router";
import { SceneStudio } from "@/routes/_authed/szene";

export const Route = createFileRoute("/_authed/hintergrund")({
  head: () => ({ meta: [{ title: "Hintergrund ändern – Bildstudio" }] }),
  component: BackgroundPage,
});

function BackgroundPage() {
  return <SceneStudio mode="mode_background" />;
}