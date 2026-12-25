import { createFileRoute } from "@tanstack/react-router";
import Studio from "@/components/studio/Studio";

export const Route = createFileRoute("/_authed/hintergrund-tauschen")({
  head: () => ({ meta: [{ title: "Hintergrund tauschen – Bildstudio" }] }),
  component: () => <Studio key="background" toolId="background" />,
});
