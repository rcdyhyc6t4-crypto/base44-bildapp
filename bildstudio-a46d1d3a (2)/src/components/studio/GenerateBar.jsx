import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatUsd } from "@/lib/tools";

export default function GenerateBar({ hint, price, onClick }) {
  return (
    <div className="sticky bottom-0 border-t bg-background py-3">
      <Button type="button" disabled={Boolean(hint)} onClick={onClick} className="h-12 w-full gap-2 text-base md:h-11 md:text-[15px]">
        <Sparkles className="h-4 w-4" /> {hint || "Los geht's"} {!hint && price != null && <span className="font-normal opacity-80">ca. {formatUsd(price)}</span>}
      </Button>
    </div>
  );
}