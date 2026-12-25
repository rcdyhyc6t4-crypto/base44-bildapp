import { Dices, Save, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

// Extras und die drei Knöpfe: Vorschlag, bauen, würfeln, Preset.
export default function ExtrasPanel({ background, value, onChange, onSuggest, busy, noBase, onBuild, onRoll, onSavePreset }) {
  return (
    <>
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="scene-extras" className="text-[13px] text-muted-foreground">Extras</label>
          <Button type="button" size="sm" variant="ghost" disabled={busy || noBase} onClick={onSuggest}><Wand2 /> Vorschlag</Button>
        </div>
        <Textarea
          id="scene-extras"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-20 text-base md:text-sm"
          maxLength={background ? 50 : undefined}
          placeholder={background ? "Höchstens 50 Zeichen, z. B. Replace the background only." : "Zusätze, werden vor dem Handy-Block angehängt."}
        />
        <p className="mt-1 text-[12px] text-muted-foreground">
          {background ? "Höchstens 50 Zeichen Zusatz zum Hintergrund." : "Deutsch erlaubt, zählt voll ins Zeichenbudget."}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="secondary" disabled={busy || noBase} onClick={onBuild}>Prompt bauen</Button>
        {!background && (<>
          <Button type="button" size="sm" variant="outline" disabled={busy} onClick={onRoll}><Dices /> Würfeln</Button>
          <Button type="button" size="sm" variant="outline" disabled={busy} onClick={onSavePreset}><Save /> Als Preset speichern</Button>
        </>)}
      </div>
    </>
  );
}