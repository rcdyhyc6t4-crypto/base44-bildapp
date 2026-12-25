import { Info } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export default function InfoButton({ text }) {
  return (
    <Popover>
      <PopoverTrigger aria-label="Hilfe" className="rounded-full p-2 text-primary hover:bg-secondary">
        <Info className="h-[18px] w-[18px]" />
      </PopoverTrigger>
      <PopoverContent className="w-72 text-sm leading-relaxed">{text}</PopoverContent>
    </Popover>
  );
}
