import { createFileRoute } from "@tanstack/react-router";
import Studio from "@/components/studio/Studio";

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "Bild erstellen – Bildstudio" }] }),
  component: () => <Studio key="create" toolId="create" />,
});
