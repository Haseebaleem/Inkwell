import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Archive, FileText, Pin, Plus, RotateCcw, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { NoteCard } from "@/components/notes/NoteCard";
import { useCreateNote, useEmptyTrash, useNoteAction, useNoteList } from "@/hooks/useNotes";
import type { NoteView } from "@/api/notes";

const VIEWS: Record<NoteView, { title: string; empty: string; icon: typeof FileText }> = {
  all: { title: "All notes", empty: "No notes yet. Create your first one.", icon: FileText },
  pinned: { title: "Pinned", empty: "Pin a note to keep it at the top.", icon: Pin },
  archived: { title: "Archive", empty: "Archived notes stay out of your way here.", icon: Archive },
  trash: { title: "Trash", empty: "Trash is empty.", icon: Trash2 },
};

export function NotesPage({ view }: { view: NoteView }) {
  const [params, setParams] = useSearchParams();
  const urlQ = params.get("q") ?? "";
  const tag = params.get("tag") ?? "";
  const [search, setSearch] = useState(urlQ);
  const navigate = useNavigate();

  // Debounce typing into the URL (?q=), which drives the query.
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (search === urlQ) return;
      const next = new URLSearchParams(params);
      if (search) next.set("q", search);
      else next.delete("q");
      setParams(next, { replace: true });
    }, 250);
    return () => window.clearTimeout(t);
  }, [search, urlQ, params, setParams]);

  const { data, isLoading, isError, refetch } = useNoteList(view, urlQ, tag);
  const create = useCreateNote();
  const action = useNoteAction();
  const emptyTrash = useEmptyTrash();
  const meta = VIEWS[view];

  async function newNote() {
    const note = await create.mutateAsync({ tags: tag ? [tag] : [], pinned: view === "pinned" });
    navigate(`/notes/${note.id}`, { state: { fresh: true } });
  }

  function clearTag() {
    const next = new URLSearchParams(params);
    next.delete("tag");
    setParams(next, { replace: true });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{meta.title}</h1>
          <p className="text-sm text-muted-foreground">
            {data ? `${data.total} note${data.total === 1 ? "" : "s"}` : " "}
          </p>
        </div>
        {view === "trash" ? (
          <Button
            variant="outline"
            disabled={!data?.total || emptyTrash.isPending}
            onClick={() => {
              if (window.confirm("Delete every note in the trash for good?")) emptyTrash.mutate();
            }}
          >
            <Trash2 className="mr-2 h-4 w-4" /> Empty trash
          </Button>
        ) : (
          <Button onClick={newNote} disabled={create.isPending}>
            <Plus className="mr-2 h-4 w-4" /> New note
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, text or tags"
            aria-label="Search notes"
            className="pl-9"
          />
        </div>
        {tag && (
          <button
            onClick={clearTag}
            className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20"
          >
            #{tag} <X className="h-3 w-3" aria-label="Clear tag filter" />
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-36 rounded-lg" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          Could not load notes.{" "}
          <button className="text-primary underline" onClick={() => void refetch()}>
            Try again
          </button>
        </div>
      ) : data && data.notes.length === 0 ? (
        <div className="flex flex-col items-center rounded-lg border border-dashed p-12 text-center">
          <meta.icon className="h-8 w-8 text-muted-foreground/60" />
          <p className="mt-3 text-sm text-muted-foreground">
            {urlQ || tag ? "No notes match this filter." : meta.empty}
          </p>
          {view !== "trash" && !urlQ && !tag && (
            <Button className="mt-4" size="sm" onClick={newNote}>
              <Plus className="mr-2 h-4 w-4" /> New note
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data?.notes.map((note) =>
            view === "trash" ? (
              <NoteCard
                key={note.id}
                note={note}
                actions={
                  <>
                    <Button size="sm" variant="outline" onClick={() => action.mutate({ id: note.id, action: "restore" })}>
                      <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Restore
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => {
                        if (window.confirm("Delete this note for good?")) action.mutate({ id: note.id, action: "remove" });
                      }}
                    >
                      <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Delete forever
                    </Button>
                  </>
                }
              />
            ) : (
              <NoteCard key={note.id} note={note} />
            ),
          )}
        </div>
      )}
    </div>
  );
}
