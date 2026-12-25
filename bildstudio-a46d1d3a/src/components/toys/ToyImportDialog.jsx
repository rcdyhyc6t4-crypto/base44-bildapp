import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Link2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { importToy } from "@/lib/server-fns";

// Ein Toy aus einem Produktlink anlegen: Angaben und Bilder kommen von der Seite.
export default function ToyImportDialog({ onClose, onImported }) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const queryClient = useQueryClient();

  const start = async () => {
    if (!/^https?:\/\//i.test(url.trim())) return toast.error("Bitte einen Link einfügen, der mit http beginnt.");
    setBusy(true);
    setError(null);
    try {
      const result = await importToy({ data: { url: url.trim() } });
      if (result?.error || !result?.toy) {
        setError(result?.error ?? "Der Import hat nicht geklappt.");
        return;
      }
      queryClient.invalidateQueries({ queryKey: ["toys"] });
      toast.success("Toy angelegt. Fehlende Ansichten lassen sich im Editor ergänzen.");
      onImported(result.toy);
    } catch (thrown) {
      setError(`Der Import hat nicht geklappt: ${String(thrown?.message ?? thrown).slice(0, 200)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(value) => { if (!value) onClose(); }}>
      <DialogContent aria-describedby={undefined} className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Toy aus Link</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <p className="text-[13px] text-muted-foreground">
            Link zur Produktseite einfügen. Name, Farbe, Material und Maße werden gelesen, die Produktbilder privat gespeichert.
            Danach im Editor prüfen und ergänzen.
          </p>
          <Input
            value={url}
            maxLength={600}
            placeholder="https://…"
            onChange={(event) => setUrl(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); start(); } }}
            className="h-10"
          />
          {error && <p className="rounded-xl border border-destructive/40 bg-destructive/5 p-2.5 text-[13px]">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>Abbrechen</Button>
            <Button size="sm" disabled={busy} onClick={start}>
              {busy ? <Loader2 className="animate-spin" /> : <Link2 />} Anlegen
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}