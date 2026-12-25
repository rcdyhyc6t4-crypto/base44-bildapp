import NegativeField from "@/components/prompt/NegativeField";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { TARGET_CHARS } from "@/lib/sceneAssembler";
import { IDENTITY_MARKER } from "@/lib/sceneCatalog";

const GREEN = 1000;

// Section 2: characters, a live counter and the short mode switch.
export default function ScenePromptFields({
  promptEn, promptDe, onChangeEn, limit = 1500, compact, onCompact, locked = false,
  negative = "", onChangeNegative,
}) {
  const chars = promptEn.length;
  const hard = Math.floor(limit * 0.9);
  const tone = chars > TARGET_CHARS ? "text-destructive" : chars > GREEN ? "text-yellow-600" : "text-green-600";
  const hasMarker = new RegExp(IDENTITY_MARKER, "i").test(promptEn ?? "");

  return (
    <div className="space-y-3">
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="scene-prompt" className="text-[13px] text-muted-foreground">Positiv-Prompt (englisch, editierbar)</label>
          <label className="flex items-center gap-2 text-[12px] text-muted-foreground">
            Kurzmodus
            <Switch aria-label="Kurzmodus" checked={Boolean(compact)} onCheckedChange={onCompact} disabled={locked} />
          </label>
        </div>
        <Textarea
          id="scene-prompt"
          value={promptEn}
          onChange={(event) => onChangeEn(event.target.value)}
          readOnly={locked}
          disabled={locked}
          className="min-h-40 text-base md:text-sm"
          placeholder={locked ? "Erst Quelle und Szene wählen" : "Prompt bauen, dann hier prüfen."}
        />
        <p className={`mt-1 text-[12px] ${tone}`}>
          {chars.toLocaleString("de-DE")} / {Number(limit).toLocaleString("de-DE")} Zeichen
          {chars > hard ? " · Senden gesperrt" : chars > TARGET_CHARS ? " · über dem Ziel 1.250" : ""}
        </p>
        {/* Block 10: der Identitätsblock wird beim Senden selbstheilend eingesetzt. */}
        <p className="mt-1 text-[12px] text-muted-foreground">
          {hasMarker ? "Identitätsblock: vorhanden" : "Identitätsblock wird eingesetzt."}
        </p>
      </div>
      {onChangeNegative && (
        <NegativeField id="scene-negative" value={negative} onChange={onChangeNegative} disabled={locked} />
      )}
      <div>
        <label htmlFor="scene-prompt-de" className="mb-1.5 block text-[13px] text-muted-foreground">Kurzfassung (wird nicht gesendet)</label>
        <Textarea id="scene-prompt-de" value={promptDe} readOnly className="min-h-24 bg-secondary/40 text-[13px] md:text-sm" />
      </div>
    </div>
  );
}