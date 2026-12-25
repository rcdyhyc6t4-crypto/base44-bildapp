import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { HOLDS, SCOPES, SPOTS, SUBJECTS, fillOptionsOf, spotOf } from "@/lib/removeOptions";

const Chip = ({ active, children, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "rounded-full border px-2.5 py-1 text-[12px] transition",
      active ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary",
    )}
  >
    {children}
  </button>
);

// Auswahlmenü: was weg soll, womit die Lücke gefüllt wird und wie viel Umfeld sich ändert.
export default function RemoveQuestions({ answers, onChange }) {
  const fills = fillOptionsOf(answers.subject);
  // Nur bei einem Gegenstand ist die Stelle im Körper eine Frage.
  const showsSpot = answers.subject === "object" || answers.subject === "other";
  const spot = spotOf(answers.spot);
  const scopeStep = showsSpot ? 4 : 3;

  return (
    <div className="space-y-3">
      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">1. Was soll weg?</p>
        <div className="flex flex-wrap gap-1.5">
          {SUBJECTS.map((entry) => (
            <Chip
              key={entry.id}
              active={answers.subject === entry.id}
              onClick={() => onChange({ ...answers, subject: entry.id, fill: entry.fills[0], spot: "none", depth: "", hold: "free" })}
            >
              {entry.label}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">2. Womit die Lücke füllen?</p>
        <div className="flex flex-wrap gap-1.5">
          {fills.map((entry) => (
            <Chip key={entry.id} active={answers.fill === entry.id} onClick={() => onChange({ ...answers, fill: entry.id })}>
              {entry.label}
            </Chip>
          ))}
        </div>
      </div>

      {/* Wo es steckt, wie tief und ob eine Hand es hält: das entscheidet über die Stelle danach. */}
      {showsSpot && (
        <div className="space-y-2">
          <div>
            <p className="mb-1.5 text-[13px] text-muted-foreground">3. Wo steckt es?</p>
            <div className="flex flex-wrap gap-1.5">
              {SPOTS.map((entry) => (
                <Chip key={entry.id} active={(answers.spot || "none") === entry.id} onClick={() => onChange({ ...answers, spot: entry.id })}>
                  {entry.label}
                </Chip>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            {spot.inside && (
              <div>
                <p className="mb-1.5 text-[13px] text-muted-foreground">Wie tief steckt es? (cm)</p>
                <Input
                  type="number"
                  min="0"
                  max="40"
                  step="1"
                  inputMode="decimal"
                  value={answers.depth ?? ""}
                  placeholder="z. B. 8"
                  onChange={(event) => onChange({ ...answers, depth: event.target.value })}
                  className="h-9 w-28"
                />
              </div>
            )}
            <div>
              <p className="mb-1.5 text-[13px] text-muted-foreground">Wird es gehalten?</p>
              <div className="flex flex-wrap gap-1.5">
                {HOLDS.map((entry) => (
                  <Chip key={entry.id} active={(answers.hold || "free") === entry.id} onClick={() => onChange({ ...answers, hold: entry.id })}>
                    {entry.label}
                  </Chip>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">{scopeStep}. Wie viel darf sich ändern?</p>
        <div className="flex flex-wrap gap-1.5">
          {SCOPES.map((entry) => (
            <Chip key={entry.id} active={answers.scope === entry.id} onClick={() => onChange({ ...answers, scope: entry.id })}>
              {entry.label}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">Genauer gesagt (optional)</p>
        <Input
          value={answers.detail}
          maxLength={120}
          placeholder={spot.inside ? "z. B. nur die Spitze schaut noch raus" : "z. B. die Mülltonne links"}
          onChange={(event) => onChange({ ...answers, detail: event.target.value })}
          className="h-9"
        />
      </div>
    </div>
  );
}