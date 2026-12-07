import { Link } from "react-router-dom";
import { Archive, Pin } from "lucide-react";
import type { Note } from "@/api/notes";
import { noteExcerpt, noteTitle, relativeTime } from "@/lib/notes";
import { cn } from "@/lib/utils";

interface NoteCardProps {
  note: Note;
  /** Trash cards are not links; their actions are rendered by the caller. */
  actions?: React.ReactNode;
}

export function NoteCard({ note, actions }: NoteCardProps) {
  const excerpt = noteExcerpt(note);
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <h3 className="line-clamp-2 font-medium leading-snug">{noteTitle(note)}</h3>
        {note.pinned && <Pin className="h-3.5 w-3.5 shrink-0 fill-primary text-primary" aria-label="Pinned" />}
        {note.archived && <Archive className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-label="Archived" />}
      </div>
      <p className={cn("mt-1.5 line-clamp-3 text-sm text-muted-foreground", !excerpt && "italic")}>
        {excerpt || "Empty note"}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
        {note.tags.slice(0, 4).map((t) => (
          <span key={t} className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
            #{t}
          </span>
        ))}
        {note.tags.length > 4 && <span className="text-[11px] text-muted-foreground">+{note.tags.length - 4}</span>}
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">
          {relativeTime(note.trashedAt ?? note.updatedAt)}
        </span>
      </div>
    </>
  );

  const base =
    "flex h-full flex-col rounded-lg border bg-card p-4 text-left transition-colors";
  if (actions) {
    return (
      <div className={base}>
        {body}
        <div className="mt-3 flex gap-2 border-t pt-3">{actions}</div>
      </div>
    );
  }
  return (
    <Link
      to={`/notes/${note.id}`}
      className={cn(base, "hover:border-primary/50 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}
    >
      {body}
    </Link>
  );
}
