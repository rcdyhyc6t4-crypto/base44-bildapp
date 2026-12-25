import { useState } from "react";
import { Outlet } from "@tanstack/react-router";
import { Aperture, Menu } from "lucide-react";
import Sidebar from "@/components/studio/Sidebar";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function AppShell() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-dvh md:grid md:h-dvh md:grid-cols-[230px_minmax(0,1fr)] md:overflow-hidden">
      <aside className="hidden min-h-0 md:block"><Sidebar /></aside>
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between bg-sidebar px-4 md:hidden">
        <span className="flex items-center gap-2 text-lg font-bold text-sidebar-primary"><Aperture className="h-5 w-5" /> Bildstudio</span>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger aria-label="Menü" className="-mr-2 flex h-11 w-11 items-center justify-center text-sidebar-foreground"><Menu /></SheetTrigger>
          <SheetContent side="left" aria-describedby={undefined} className="w-72 border-0 p-0">
            <SheetTitle className="sr-only">Menü</SheetTitle>
            <Sidebar onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>
      <main className="min-h-0 min-w-0"><Outlet /></main>
    </div>
  );
}
