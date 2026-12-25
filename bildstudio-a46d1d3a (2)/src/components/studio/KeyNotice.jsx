import { useQuery } from "@tanstack/react-query";
import { KeyRound } from "lucide-react";
import { getStatus } from "@/lib/server-fns";

export default function KeyNotice({ provider = "openrouter" }) {
  const { data } = useQuery({ queryKey: ["status"], queryFn: () => getStatus() });
  const venice = provider === "venice";
  if (!data || (venice ? data.hasVeniceKey : data.hasKey)) return null;
  const name = venice ? "VENICE_API_KEY" : "OPENROUTER_API_KEY";
  return (
    <div className="mb-4 flex gap-3 rounded-xl border border-primary/30 bg-secondary p-4 text-sm leading-relaxed">
      <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
      <p><strong>Fast fertig: Der API-Schlüssel für {venice ? "Venice.ai" : "OpenRouter"} fehlt noch.</strong><br />In Base44 bei dieser App: Dashboard → Secrets → Add Secret. Name: <code className="select-all break-all font-mono">{name}</code></p>
    </div>
  );
}