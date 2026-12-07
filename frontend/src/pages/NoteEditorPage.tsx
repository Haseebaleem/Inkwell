import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Archive, ArchiveRestore, ArrowLeft, Check, Eye, Loader2, Pencil, Pin, PinOff, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Markdown } from "@/components/notes/Markdown";
import { TagInput } from "@/components/notes/TagInput";
import { notesApi, type Note } from "@/api/notes";
import { noteKeys, useNote, useNoteAction, useUpdateNote } from "@/hooks/useNotes";
import { relativeTime } from "@/lib/notes";
import { cn } from "@/lib/utils";

export function NoteEditorPage() {
  const { id = "" } = useParams();
  const { data: note, isLoading, error } = useNote(id);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }
  if (error || !note) {
    const notFound = isAxiosError(error) && error.response?.status === 404;
    return (
      <div className="mx-auto max-w-md rounded-lg border border-dashed p-10 text-center">
        <p className="text-sm text-muted-foreground">
          {notFound ? "This note doesn't exist or was deleted." : "Could not load this note."}
        </p>
        <Button asChild className="mt-4" size="sm" variant="outline">
          <Link to="/notes">Back to notes</Link>
        </Button>
      </div>
    );
  }
  // Keyed by id so the draft state starts fresh for every note.
  return <Editor key={note.id} note={note} />;
}

type Draft = Pick<Note, "title" | "content" | "tags">;
type SaveState = "saved" | "dirty" | "saving" | "error";

const same = (a: Draft, b: Draft) =>
  a.title === b.title && a.content === b.content && a.tags.join("\u0000") === b.tags.join("\u0000");

function diff(from: Draft, to: Draft): Partial<Draft> {
  const out: Partial<Draft> = {};
  if (from.title !== to.title) out.title = to.title;
  if (from.content !== to.content) out.content = to.content;
  if (from.tags.join("\u0000") !== to.tags.join("\u0000")) out.tags = to.tags;
  return out;
}

function Editor({ note }: { note: Note }) {
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();
  // "fresh" = just created from a New note button. Read once, then cleared from
  // the history entry so a reload does not treat the note as new again.
  const fresh = useRef(Boolean((location.state as { fresh?: boolean } | null)?.fresh)).current;
  useEffect(() => {
    if ((location.state as { fresh?: boolean } | null)?.fresh) {
      navigate(location.pathname + location.search, { replace: true, state: null });
    }
  }, [location.pathname, location.search, location.state, navigate]);

  const [draft, setDraft] = useState<Draft>({ title: note.title, content: note.content, tags: note.tags });
  const [state, setState] = useState<SaveState>("saved");
  const [mode, setMode] = useState<"write" | "preview">(note.content && !fresh ? "preview" : "write");
  const saved = useRef<Draft>({ title: note.title, content: note.content, tags: note.tags });
  const latest = useRef(draft);
  latest.current = draft;
  const queue = useRef<Promise<void>>(Promise.resolve());

  const update = useUpdateNote(note.id);
  const mutate = useRef(update.mutateAsync);
  mutate.current = update.mutateAsync;
  const action = useNoteAction();
  const readOnly = note.trashedAt !== null;

  // Saves run one after another; each sends only what changed since the last save.
  const save = useCallback(() => {
    queue.current = queue.current.then(async () => {
      const target = latest.current;
      const changes = diff(saved.current, target);
      if (Object.keys(changes).length === 0) return;
      setState("saving");
      try {
        await mutate.current(changes);
        saved.current = target;
        setState(same(latest.current, target) ? "saved" : "dirty");
      } catch {
        setState("error");
      }
    });
    return queue.current;
  }, []);

  // Debounced autosave.
  useEffect(() => {
    if (readOnly || same(draft, saved.current)) return;
    setState("dirty");
    const t = window.setTimeout(() => void save(), 700);
    return () => window.clearTimeout(t);
  }, [draft, readOnly, save]);

  // Ctrl/Cmd+S saves now; warn before closing the tab with unsaved text.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void save();
      }
    };
    const onUnload = (e: BeforeUnloadEvent) => {
      if (!same(latest.current, saved.current)) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, [save]);

  // Leaving the page: flush unsaved text; drop a brand-new note left empty.
  // The work runs a tick later and only if the editor did not mount again
  // (React StrictMode unmounts and remounts once in development).
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      window.setTimeout(() => {
        if (mounted.current) return;
        leave();
      }, 0);
    };
    function leave() {
      const d = latest.current;
      const empty = !d.title.trim() && !d.content.trim() && d.tags.length === 0;
      if (fresh && empty) {
        void notesApi
          .trash(note.id)
          .then(() => notesApi.remove(note.id))
          .finally(() => void qc.invalidateQueries({ queryKey: noteKeys.all }));
        return;
      }
      const changes = diff(saved.current, d);
      if (Object.keys(changes).length && !readOnly) {
        void notesApi.update(note.id, changes).then(() => void qc.invalidateQueries({ queryKey: noteKeys.all }));
      }
    }
  }, [fresh, note.id, qc, readOnly]);

  // Grow the textarea with its content so the page, not the box, scrolls.
  const area = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 320)}px`;
  }, [draft.content, mode]);

  const setField = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <div className="mx-auto max-w-3xl">
      <div className="sticky top-0 z-10 -mx-4 mb-4 flex flex-wrap items-center gap-2 border-b bg-background/90 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} aria-label="Back">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <SaveIndicator state={state} updatedAt={note.updatedAt} onRetry={() => void save()} />
        <div className="ml-auto flex items-center gap-1">
          {!readOnly && (
            <>
              <div className="mr-1 inline-flex rounded-md border p-0.5" role="tablist" aria-label="Editor mode">
                {(["write", "preview"] as const).map((m) => (
                  <button
                    key={m}
                    role="tab"
                    aria-selected={mode === m}
                    onClick={() => setMode(m)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium capitalize",
                      mode === m ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {m === "write" ? <Pencil className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    <span className="hidden sm:inline">{m}</span>
                  </button>
                ))}
              </div>
              <Button
                variant="ghost"
                size="icon"
                title={note.pinned ? "Unpin" : "Pin"}
                aria-label={note.pinned ? "Unpin" : "Pin"}
                onClick={() => update.mutate({ pinned: !note.pinned })}
              >
                {note.pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title={note.archived ? "Unarchive" : "Archive"}
                aria-label={note.archived ? "Unarchive" : "Archive"}
                onClick={() => update.mutate({ archived: !note.archived })}
              >
                {note.archived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="Move to trash"
                aria-label="Move to trash"
                className="text-destructive hover:text-destructive"
                onClick={async () => {
                  await save();
                  await action.mutateAsync({ id: note.id, action: "trash" });
                  navigate("/notes", { replace: true });
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      {readOnly && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm">
          <span>This note is in the trash. Restore it to edit.</span>
          <Button size="sm" variant="outline" onClick={() => action.mutate({ id: note.id, action: "restore" })}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Restore
          </Button>
        </div>
      )}

      <input
        value={draft.title}
        onChange={(e) => setField("title", e.target.value.slice(0, 200))}
        placeholder="Untitled"
        aria-label="Title"
        readOnly={readOnly}
        autoFocus={fresh}
        className="w-full bg-transparent text-3xl font-semibold tracking-tight outline-none placeholder:text-muted-foreground/50"
      />
      <TagInput
        className="mt-3"
        value={draft.tags}
        onChange={(tags) => setField("tags", tags)}
        disabled={readOnly}
      />
      <div className="mt-5 border-t pt-5">
        {mode === "write" && !readOnly ? (
          <textarea
            ref={area}
            value={draft.content}
            onChange={(e) => setField("content", e.target.value)}
            placeholder={"Start writing… Markdown works: # heading, **bold**, - [ ] task, ```code```"}
            aria-label="Note content"
            spellCheck
            className="block w-full resize-none bg-transparent font-mono text-[14px] leading-7 outline-none placeholder:text-muted-foreground/50"
          />
        ) : draft.content.trim() ? (
          <Markdown source={draft.content} />
        ) : (
          <p className="text-sm italic text-muted-foreground">Nothing written yet.</p>
        )}
      </div>
    </div>
  );
}

function SaveIndicator({ state, updatedAt, onRetry }: { state: SaveState; updatedAt: string; onRetry: () => void }) {
  if (state === "saving" || state === "dirty") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite">
        <Loader2 className="h-3 w-3 animate-spin" /> Saving…
      </span>
    );
  }
  if (state === "error") {
    return (
      <span className="text-xs text-destructive" aria-live="assertive">
        Not saved.{" "}
        <button className="underline" onClick={onRetry}>
          Retry
        </button>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite">
      <Check className="h-3 w-3 text-primary" /> Saved · {relativeTime(updatedAt)}
    </span>
  );
}
