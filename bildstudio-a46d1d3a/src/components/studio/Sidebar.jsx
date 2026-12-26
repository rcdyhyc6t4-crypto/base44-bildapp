import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Aperture, Bookmark, Clapperboard, Copy, Eye, Images, ListChecks, LogOut, Mountain, Package, Pencil, Users, Wallet } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isPending } from "@/lib/pendingPrompt";
import { getStatus } from "@/lib/server-fns";
import { formatUsd, TOOLS } from "@/lib/tools";

const SECTIONS = [
  { path: "/vorschau", title: "Szenen-Vorschau", icon: Eye },
  { path: "/szene", title: "Bildgenerierung", icon: Clapperboard },
  { path: "/hintergrund", title: "Hintergrund ändern", icon: Mountain },
  { path: "/vorlage", title: "Vorlage nachstellen", icon: Copy },
  { path: "/referenzen", title: "Referenzen", icon: Users },
];

const ITEM = "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] text-sidebar-foreground hover:bg-sidebar-accent md:min-h-9 md:text-sm";
const ACTIVE = { className: "bg-sidebar-accent font-semibold text-sidebar-primary" };

export default function Sidebar({ onNavigate }) {
  const { logout } = useAuth();
  const { data: status } = useQuery({ queryKey: ["status"], queryFn: () => getStatus() });
  const guard = (event) => {
    if (isPending() && !window.confirm("Prompt verwerfen?")) event.preventDefault();
    else onNavigate?.();
  };
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-sidebar px-4 pb-4">
      <div className="mb-3 flex h-16 shrink-0 items-center justify-center gap-2 border-b border-sidebar-border text-xl font-bold text-sidebar-primary">
        <Aperture className="h-6 w-6" /> Bildstudio
      </div>
      <nav className="space-y-0.5">
        {Object.values(TOOLS).map(({ path, title, icon: Icon }) => (
          <Link key={path} to={path} onClick={onNavigate} activeOptions={{ exact: true, includeSearch: false }} activeProps={ACTIVE} className={ITEM}>
            <Icon className="h-[18px] w-[18px]" /> {title}
          </Link>
        ))}
        <div className="!my-3 border-t border-sidebar-border" />
        <p className="px-3 pb-1 text-[11px] uppercase tracking-wide text-sidebar-foreground/60">Generator</p>
        {SECTIONS.map(({ path, title, icon: Icon }) => (
          <Link key={path} to={path} onClick={guard} activeOptions={{ exact: true }} activeProps={ACTIVE} className={ITEM}>
            <Icon className="h-[18px] w-[18px]" /> {title}
          </Link>
        ))}
        {/* Normaler Verweis: die Route liegt nicht im Baum des Routers, solange sie neu ist. */}
        <a href="/promptstudio" onClick={guard} className={ITEM}>
          <Pencil className="h-[18px] w-[18px]" /> Prompt-Werkstatt
        </a>
        <Link to="/bilder" onClick={onNavigate} activeProps={ACTIVE} className={ITEM}>
          <Images className="h-[18px] w-[18px]" /> Bildbibliothek
        </Link>
        <Link to="/promptliste" onClick={onNavigate} activeProps={ACTIVE} className={ITEM}>
          <ListChecks className="h-[18px] w-[18px]" /> Prompt-Liste
        </Link>
        <Link to="/prompts" onClick={onNavigate} activeProps={ACTIVE} className={ITEM}>
          <Bookmark className="h-[18px] w-[18px]" /> Prompt-Bibliothek
        </Link>
        <Link to="/toys" onClick={onNavigate} activeProps={ACTIVE} className={ITEM}>
          <Package className="h-[18px] w-[18px]" /> Toys
        </Link>
      </nav>
      <div className="mt-auto space-y-0.5 pt-6">
        <p className="px-3 pb-2 text-xs text-sidebar-foreground/70">Diesen Monat: {status?.monthCost != null ? formatUsd(status.monthCost) : "…"}</p>
        <a href="https://openrouter.ai/settings/credits" target="_blank" rel="noreferrer" className={ITEM}>
          <Wallet className="h-[18px] w-[18px]" /> Guthaben OpenRouter
        </a>
        <a href="https://venice.ai/settings/api" target="_blank" rel="noreferrer" className={ITEM}>
          <Wallet className="h-[18px] w-[18px]" /> Guthaben Venice.ai
        </a>
        <button type="button" onClick={() => logout()} className={ITEM}>
          <LogOut className="h-[18px] w-[18px]" /> Abmelden
        </button>
      </div>
    </div>
  );
}
