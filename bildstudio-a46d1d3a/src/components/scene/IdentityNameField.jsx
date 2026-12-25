import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Referenzen über den Namen einsetzen: "Linda" lädt ihr Set, "Mike" dein Set.
export default function IdentityNameField({
  herName, himName, onHerName, onHimName, herOptions = [], himOptions = [], onApply, disabled,
}) {
  const row = (label, value, setValue, options, listId, kind) => (
    <div>
      <p className="mb-1 text-[12px] text-muted-foreground">{label}</p>
      <div className="flex gap-1.5">
        <Input
          list={listId}
          value={value}
          disabled={disabled}
          placeholder={kind === "her" ? "z. B. Linda" : "z. B. Mike"}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            if (value?.trim()) onApply(kind, value);
          }}
          className="h-9"
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={disabled || !value?.trim()}
          onClick={() => onApply(kind, value)}
        >
          Einsetzen
        </Button>
      </div>
      <datalist id={listId}>
        {options.map((name) => <option key={name} value={name} />)}
      </datalist>
    </div>
  );

  return (
    <div className="space-y-2 rounded-lg border p-2.5">
      <p className="text-[13px]">Referenzen per Name</p>
      {row("Sie", herName, onHerName, herOptions, "identity-her-names", "her")}
      {row("Du", himName, onHimName, himOptions, "identity-him-names", "him")}
    </div>
  );
}