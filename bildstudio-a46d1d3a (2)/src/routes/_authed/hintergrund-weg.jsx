import { createFileRoute } from "@tanstack/react-router";
import Studio from "@/components/studio/Studio";

export const Route = createFileRoute("/_authed/hintergrund-weg")({
  head: () => ({ meta: [{ title: "Hintergrund weg – Bildstudio" }] }),
  component: () => <Studio key="cutout" toolId="cutout" />,
});
