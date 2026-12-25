import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import Editor from "@/components/editor/Editor";

export const Route = createFileRoute("/_authed/bearbeiten")({
  validateSearch: (search) => ({
    basis: typeof search.basis === "string" ? search.basis : undefined,
    refs: typeof search.refs === "string" ? search.refs : undefined,
  }),
  loaderDeps: ({ search }) => ({ basis: search.basis, refs: search.refs }),
  loader: async ({ deps }) => {
    const ids = [deps.basis, ...(deps.refs ? deps.refs.split(",") : [])].filter(Boolean).slice(0, 9);
    if (!ids.length) return { base: null, refs: [] };
    const records = await Promise.all(ids.map((id) => base44.entities.ImageAsset.get(id).catch(() => null)));
    const found = records.filter(Boolean);
    return { base: found[0] ?? null, refs: found.slice(1) };
  },
  head: () => ({ meta: [{ title: "Bild bearbeiten – Bildstudio" }] }),
  component: EditPage,
});

function EditPage() {
  const { base, refs } = Route.useLoaderData();
  return <Editor key={base?.id ?? "new"} initialBase={base} initialRefs={refs} />;
}