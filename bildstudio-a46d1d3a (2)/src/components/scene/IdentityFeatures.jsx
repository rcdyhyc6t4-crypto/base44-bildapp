import { useState } from "react";
import { Eye, EyeOff, Plus, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Merkmale hängen am Referenzbild, nicht am Set; nur sichtbare kommen in den Prompt (R32).
export default function IdentityFeatures({ asset, onChanged }) {
  const [draft, setDraft] = useState("");
  if (!asset) return null;
  const features = asset.feature_list ?? [];

  const save = async (list) => {
    await base44.entities.ImageAsset.update(asset.id, { feature_list: list }).catch(() => {});
    onChanged?.();
  };

  const add = async () => {
    const label = draft.trim();
    if (!label) return;
    setDraft("");
    await save([...features, { label, visible: true }]);
  };

  return (
    <div className="space-y-2">
      <p className="text-[13px] text-muted-foreground">Merkmale (nur sichtbare kommen in den Prompt)</p>
      <div className="flex flex-wrap gap-1.5">
        {features.map((feature, index) => (
          <span key={`${feature.label}-${index}`} className="flex items-center gap-1 rounded-full border px-2.5 py-1 text-[12px]">
            <button
              type="button"
              title={feature.visible ? "Sichtbar" : "Ausgeblendet"}
              onClick={() => save(features.map((entry, i) => (i === index ? { ...entry, visible: !entry.visible } : entry)))}
              className="flex items-center gap-1"
            >
              {feature.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5 opacity-50" />}
              <span className={feature.visible ? "" : "text-muted-foreground line-through"}>{feature.label}</span>
            </button>
            <button type="button" aria-label="Entfernen" onClick={() => save(features.filter((_, i) => i !== index))}>
              <X className="h-3 w-3 opacity-60" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-1.5">
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); add(); } }}
          placeholder="z. B. Nasenpiercing links"
          className="h-8 text-[13px]"
        />
        <Button type="button" size="sm" variant="outline" onClick={add}><Plus /></Button>
      </div>
    </div>
  );
}