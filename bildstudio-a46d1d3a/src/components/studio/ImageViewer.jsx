import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Download, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import SignedImage from "@/components/studio/SignedImage";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { saveImage } from "@/lib/saveImage";
import { deleteImage } from "@/lib/server-fns";

export default function ImageViewer({ image, onClose }) {
  const [confirming, setConfirming] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const close = () => { setConfirming(false); onClose(); };

  const remove = async () => {
    if (!confirming) return setConfirming(true);
    try {
      await deleteImage({ data: { id: image.id } });
      close();
      queryClient.invalidateQueries({ queryKey: ["images"] });
    } catch {
      toast.error("Löschen hat nicht geklappt. Bitte nochmal versuchen.");
    }
  };

  return (
    <Dialog open={Boolean(image)} onOpenChange={(open) => !open && close()}>
      {image && (
        <DialogContent aria-describedby={undefined} className="max-h-[95dvh] max-w-3xl overflow-y-auto p-4 sm:p-6">
          <DialogTitle className="pr-8 text-base font-medium">{image.prompt || "Bild"}</DialogTitle>
          <SignedImage image={image} className="mx-auto max-h-[65dvh] min-h-40 w-auto max-w-full rounded-lg object-contain" />
          <div className="grid gap-2 sm:grid-cols-3">
            <Button className="h-11" onClick={() => { close(); navigate({ to: "/bilder" }); }}><Pencil /> In Bibliothek</Button>
            <Button className="h-11" variant="outline" onClick={() => saveImage(image)}><Download /> Speichern</Button>
            <Button className="h-11" variant={confirming ? "destructive" : "outline"} onClick={remove}><Trash2 /> {confirming ? "Wirklich löschen?" : "Löschen"}</Button>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}