import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import ToyViewPicker from "@/components/remove/ToyViewPicker";
import { HOLD, PLACES, PRODUCTS, SIZES, placeOf, productOf } from "@/lib/insertOptions";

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

// Welches Objekt, wo es liegt und wie groß es ist.
export default function InsertQuestions({ value, onChange, toys = [] }) {
  const custom = toys.find((toy) => `toy:${toy.id}` === value.product) ?? null;
  // Eine Öffnung wird anders beschrieben als ein Objekt, das daneben liegt.
  const where = placeOf(value.place);

  return (
    <div className="space-y-3">
      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">1. Was soll dazu?</p>
        <div className="flex flex-wrap gap-1.5">
          {PRODUCTS.map((entry) => {
            const active = value.product === entry.id;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => onChange({ ...value, product: entry.id, view: "" })}
                className={cn(
                  "flex w-16 flex-col items-center gap-1 rounded-lg border-2 p-1 text-[11px] transition",
                  active ? "border-primary" : "border-transparent hover:border-primary/40",
                )}
              >
                <img src={entry.img} alt="" className="h-12 w-full rounded object-cover" />
                {entry.label}
              </button>
            );
          })}
        </div>
        {toys.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {toys.map((toy) => (
              <Chip
                key={toy.id}
                active={value.product === `toy:${toy.id}`}
                onClick={() => onChange({ ...value, product: `toy:${toy.id}`, view: "" })}
              >
                {toy.name}
              </Chip>
            ))}
          </div>
        )}
        {custom && (
          <p className="mt-1 text-[11px] text-muted-foreground">
            {[custom.color, custom.material].filter(Boolean).join(" · ")}
            {custom.length_cm ? ` · ${custom.length_cm} cm` : ""}
            {custom.diameter_cm ? ` · ${custom.diameter_cm} cm dick` : ""}
          </p>
        )}
      </div>

      {/* Welches Bild reist als Vorlage mit: bei einem eigenen Toy jede Ansicht. */}
      <ToyViewPicker
        toy={custom}
        fallbackImg={custom ? null : productOf(value.product).img}
        value={value.view}
        onChange={(view) => onChange({ ...value, view })}
      />

      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">2. Wohin damit?</p>
        <div className="flex flex-wrap gap-1.5">
          {PLACES.map((entry) => (
            <Chip key={entry.id} active={value.place === entry.id} onClick={() => onChange({ ...value, place: entry.id })}>
              {entry.label}
            </Chip>
          ))}
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {where.inside
            ? "Die Markierung zeigt die Stelle, die Öffnung bleibt sichtbar."
            : "Die Markierung zeigt, wo das Objekt liegt."}
        </p>
      </div>

      {/* Wie weit es drin ist: der Rest bleibt draußen. */}
      {where.inside && (
        <div>
          <p className="mb-1.5 text-[13px] text-muted-foreground">3. Wie weit drin? (cm)</p>
          <Input
            type="number"
            min="0"
            max="40"
            step="1"
            inputMode="decimal"
            value={value.depth}
            placeholder="z. B. 8"
            onChange={(event) => onChange({ ...value, depth: event.target.value })}
            className="h-9 w-28"
          />
        </div>
      )}

      {/* Gehalten oder nur gesteckt: bei "In ihrer Hand" ist es ohnehin gehalten. */}
      {value.place !== "hand" && (
        <div>
          <p className="mb-1.5 text-[13px] text-muted-foreground">Wird es gehalten?</p>
          <div className="flex flex-wrap gap-1.5">
            {HOLD.map((entry) => (
              <Chip key={entry.id} active={(value.held || "held") === entry.id} onClick={() => onChange({ ...value, held: entry.id })}>
                {entry.label}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">{where.inside ? "4." : "3."} Wie groß?</p>
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((entry) => (
            <Chip key={entry.id} active={value.size === entry.id} onClick={() => onChange({ ...value, size: entry.id })}>
              {entry.label}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">Genaue Stelle (optional)</p>
        <Input
          value={value.detail}
          maxLength={120}
          placeholder={where.inside ? "z. B. nur die Spitze, schräg von unten" : "z. B. auf dem Nachttisch links"}
          onChange={(event) => onChange({ ...value, detail: event.target.value })}
          className="h-9"
        />
      </div>
    </div>
  );
}