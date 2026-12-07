import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { notesApi, type Note, type NoteInput, type NoteView } from "@/api/notes";
import { apiErrorMessage } from "@/lib/apiError";

export const noteKeys = {
  all: ["notes"] as const,
  list: (view: NoteView, q: string, tag: string) => ["notes", "list", view, q, tag] as const,
  one: (id: string) => ["notes", "one", id] as const,
  tags: ["notes", "tags"] as const,
  stats: ["notes", "stats"] as const,
};

export function useNoteList(view: NoteView, q: string, tag: string) {
  return useQuery({
    queryKey: noteKeys.list(view, q, tag),
    queryFn: () => notesApi.list({ view, q: q || undefined, tag: tag || undefined }),
    placeholderData: (prev) => prev,
  });
}

export function useNote(id: string) {
  return useQuery({ queryKey: noteKeys.one(id), queryFn: () => notesApi.get(id), retry: false });
}

export function useTags() {
  return useQuery({ queryKey: noteKeys.tags, queryFn: notesApi.tags });
}

export function useNoteStats() {
  return useQuery({ queryKey: noteKeys.stats, queryFn: notesApi.stats });
}

/** Lists, tags and stats all depend on every note change. */
function useInvalidateLists() {
  const qc = useQueryClient();
  return (note?: Note) => {
    if (note) qc.setQueryData(noteKeys.one(note.id), note);
    void qc.invalidateQueries({ queryKey: ["notes", "list"] });
    void qc.invalidateQueries({ queryKey: noteKeys.tags });
    void qc.invalidateQueries({ queryKey: noteKeys.stats });
  };
}

export function useCreateNote() {
  const done = useInvalidateLists();
  return useMutation({
    mutationFn: (input: NoteInput) => notesApi.create(input),
    onSuccess: (note) => done(note),
    onError: (e) => toast.error(apiErrorMessage(e, "Could not create the note")),
  });
}

export function useUpdateNote(id: string) {
  const done = useInvalidateLists();
  return useMutation({
    mutationFn: (input: NoteInput) => notesApi.update(id, input),
    onSuccess: (note) => done(note),
    onError: (e) => toast.error(apiErrorMessage(e, "Could not save the note")),
  });
}

type NoteAction = "trash" | "restore" | "remove";

export function useNoteAction() {
  const done = useInvalidateLists();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, action }: { id: string; action: NoteAction }) => {
      if (action === "remove") {
        await notesApi.remove(id);
        return undefined;
      }
      return action === "trash" ? notesApi.trash(id) : notesApi.restore(id);
    },
    onSuccess: (note, { id, action }) => {
      if (action === "remove") qc.removeQueries({ queryKey: noteKeys.one(id) });
      done(note);
      toast.success(
        action === "trash" ? "Moved to trash" : action === "restore" ? "Note restored" : "Deleted for good",
      );
    },
    onError: (e) => toast.error(apiErrorMessage(e, "Something went wrong")),
  });
}

export function useEmptyTrash() {
  const done = useInvalidateLists();
  return useMutation({
    mutationFn: notesApi.emptyTrash,
    onSuccess: (n) => {
      done();
      toast.success(`${n} note${n === 1 ? "" : "s"} deleted`);
    },
    onError: (e) => toast.error(apiErrorMessage(e, "Could not empty the trash")),
  });
}
