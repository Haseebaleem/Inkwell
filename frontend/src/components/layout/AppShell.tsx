import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { cn } from "@/lib/utils";

export function AppShell() {
  const [navOpen, setNavOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setNavOpen(false), [pathname]);
  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setNavOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navOpen]);

  return (
    <div className="h-dvh flex flex-col overflow-hidden bg-background text-foreground">
      <Topbar className="shrink-0 border-b bg-card/60 backdrop-blur" onMenu={() => setNavOpen(true)} />
      <div className="flex flex-1 overflow-hidden">
        {navOpen && (
          <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setNavOpen(false)} aria-hidden="true" />
        )}
        <aside
          id="app-nav"
          className={cn(
            "w-64 md:w-60 shrink-0 border-r overflow-y-auto bg-card md:bg-card/30",
            "fixed inset-y-0 left-0 z-50 transition-transform duration-200 md:static md:z-auto md:translate-x-0",
            navOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full",
          )}
        >
          <div className="flex h-14 items-center justify-end border-b px-3 md:hidden">
            <button
              onClick={() => setNavOpen(false)}
              className="rounded-md p-2 text-muted-foreground hover:bg-muted"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <Sidebar />
        </aside>
        <main className="flex-1 min-h-0 overflow-y-auto">
          <div className="px-4 pb-10 pt-4 sm:px-6 sm:pt-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
