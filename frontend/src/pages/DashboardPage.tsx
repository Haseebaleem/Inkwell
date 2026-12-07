import { Link, useNavigate } from "react-router-dom";
import { Archive, FileText, Pin, Plus, Tag, Trash2, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NoteCard } from "@/components/notes/NoteCard";
import { useCreateNote, useNoteStats } from "@/hooks/useNotes";
import { useAuthStore } from "@/stores/authStore";

function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading } = useNoteStats();
  const create = useCreateNote();
  const navigate = useNavigate();

  async function newNote() {
    const note = await create.mutateAsync({});
    navigate(`/notes/${note.id}`, { state: { fresh: true } });
  }

  const tiles: { label: string; value?: number; to: string; icon: LucideIcon }[] = [
    { label: "Notes", value: data?.stats.active, to: "/notes", icon: FileText },
    { label: "Pinned", value: data?.stats.pinned, to: "/pinned", icon: Pin },
    { label: "Tags", value: data?.stats.tags, to: "/tags", icon: Tag },
    { label: "Archived", value: data?.stats.archived, to: "/archive", icon: Archive },
    { label: "In trash", value: data?.stats.trashed, to: "/trash", icon: Trash2 },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {greeting()}
            {user?.name ? `, ${user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="text-sm text-muted-foreground">Capture an idea, then find it again in seconds.</p>
        </div>
        <Button onClick={newNote} disabled={create.isPending}>
          <Plus className="mr-2 h-4 w-4" /> New note
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {tiles.map((t) => (
          <Link
            key={t.label}
            to={t.to}
            className="rounded-lg border bg-card p-4 transition-colors hover:border-primary/50"
          >
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-muted-foreground">
              {t.label}
              <t.icon className="h-4 w-4" />
            </div>
            {isLoading ? (
              <Skeleton className="mt-2 h-8 w-10" />
            ) : (
              <p className="mt-2 text-3xl font-semibold tabular-nums">{t.value ?? 0}</p>
            )}
          </Link>
        ))}
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Recently edited</h2>
          <Link to="/notes" className="text-sm text-primary hover:underline">
            All notes →
          </Link>
        </div>
        {isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-36 rounded-lg" />
            ))}
          </div>
        ) : data?.recent.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.recent.map((n) => (
              <NoteCard key={n.id} note={n} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
            Your notes will show up here.
          </div>
        )}
      </section>
    </div>
  );
}
