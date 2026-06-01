import type { ReactNode } from "react";

export function AuthBackground({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-screen w-screen overflow-hidden bg-background text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 30% 30%, hsl(263 70% 50% / 0.25), transparent 55%), radial-gradient(circle at 75% 70%, hsl(263 70% 40% / 0.15), transparent 60%), linear-gradient(180deg, hsl(240 10% 4%) 0%, hsl(240 10% 6%) 100%)",
        }}
      />
      <div className="relative z-10 flex h-full w-full items-center justify-center p-6">
        {children}
      </div>
    </div>
  );
}
