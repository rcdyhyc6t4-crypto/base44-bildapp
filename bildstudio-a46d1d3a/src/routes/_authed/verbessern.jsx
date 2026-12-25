import { createFileRoute } from "@tanstack/react-router";
import Studio from "@/components/studio/Studio";

export const Route = createFileRoute("/_authed/verbessern")({
  head: () => ({ meta: [{ title: "Foto verbessern – Bildstudio" }] }),
  component: () => <Studio key="enhance" toolId="enhance" />,
});
