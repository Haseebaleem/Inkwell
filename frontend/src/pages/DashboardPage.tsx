import { FileText, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthStore } from "@/stores/authStore";

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
        </h1>
        <p className="text-sm text-muted-foreground">
          This is your Inkwell workspace. Notes, tagging, and search arrive in Phase 2.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <CardTitle className="text-base">Phase 1 — Foundation complete</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>You&apos;re looking at:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>JWT auth with refresh-token rotation</li>
            <li>Independent scroll regions (try a long page)</li>
            <li>Violet shadcn theme + Geist fonts</li>
            <li>Theme toggle in the top bar</li>
          </ul>
        </CardContent>
      </Card>

      <Card className="border-dashed">
        <CardHeader className="flex flex-row items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <CardTitle className="text-base text-muted-foreground">Notes coming in Phase 2</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          The notes list, editor, tagging, search, pin/star/archive, and trash workflows land in
          the next phase.
        </CardContent>
      </Card>
    </div>
  );
}
