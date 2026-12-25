import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function OptionSelect({ label, value, onChange, options, disabled = false, placeholder }) {
  // Ein leerer Wert ist im Auswahlfeld nicht erlaubt: er steht als Platzhalter am Auslöser.
  const items = options.filter(([key]) => key !== "");
  return (
    <div className="min-w-0">
      <p className="mb-1.5 text-[13px] text-muted-foreground">{label}</p>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger aria-label={label} className="h-11 md:h-9"><SelectValue placeholder={placeholder} /></SelectTrigger>
        <SelectContent>{items.map(([key, text]) => <SelectItem key={key} value={key}>{text}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
}