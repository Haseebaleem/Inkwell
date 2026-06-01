import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function AppShell() {
  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background text-foreground">
      <Topbar className="shrink-0 border-b bg-card/60 backdrop-blur" />
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-60 shrink-0 border-r overflow-y-auto bg-card/30">
          <Sidebar />
        </aside>
        <main className="flex-1 min-h-0 overflow-y-auto">
          <div className="p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
