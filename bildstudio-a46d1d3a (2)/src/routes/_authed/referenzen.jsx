import { createFileRoute } from "@tanstack/react-router";
import ReferenceCreator from "@/components/references/ReferenceCreator";
import ReferenceSetList from "@/components/references/ReferenceSetList";

export const Route = createFileRoute("/_authed/referenzen")({
  head: () => ({ meta: [{ title: "Referenzen – Bildstudio" }] }),
  component: ReferencesPage,
});

function ReferencesPage() {
  return (
    <div className="px-4 pb-8 md:h-full md:overflow-y-auto md:px-5">
      <div className="flex h-16 items-center gap-3">
        <h1 className="text-xl md:text-2xl">Referenzen erstellen</h1>
      </div>
      <p className="mb-4 max-w-2xl text-[13px] text-muted-foreground">
        Lade Körper- und Gesichtsbilder hoch und beschreibe, wie die Person aussehen soll. Daraus entstehen
        mehrere Ganzkörper- und Gesichtsbilder, die mit Namen in der Bibliothek gespeichert werden.
      </p>
      <ReferenceCreator />
      <ReferenceSetList />
    </div>
  );
}