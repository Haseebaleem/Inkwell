import { client } from "./client";

export type NoteView = "all" | "pinned" | "archived" | "trash";

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  archived: boolean;
  trashedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NoteList {
  notes: Note[];
  total: number;
  page: number;
  pages: number;
}

export interface NoteStats {
  stats: { active: number; pinned: number; archived: number; trashed: number; tags: number };
  recent: Note[];
}

export type NoteInput = Partial<Pick<Note, "title" | "content" | "tags" | "pinned" | "archived">>;

export const notesApi = {
  list: (params: { view: NoteView; q?: string; tag?: string }) =>
    client.get<NoteList>("/api/notes", { params: { ...params, limit: 100 } }).then((r) => r.data),
  get: (id: string) => client.get<{ note: Note }>(`/api/notes/${id}`).then((r) => r.data.note),
  create: (input: NoteInput) => client.post<{ note: Note }>("/api/notes", input).then((r) => r.data.note),
  update: (id: string, input: NoteInput) =>
    client.patch<{ note: Note }>(`/api/notes/${id}`, input).then((r) => r.data.note),
  trash: (id: string) => client.post<{ note: Note }>(`/api/notes/${id}/trash`).then((r) => r.data.note),
  restore: (id: string) => client.post<{ note: Note }>(`/api/notes/${id}/restore`).then((r) => r.data.note),
  remove: (id: string) => client.delete(`/api/notes/${id}`).then(() => undefined),
  emptyTrash: () => client.delete<{ deleted: number }>("/api/notes/trash").then((r) => r.data.deleted),
  tags: () => client.get<{ tags: { tag: string; count: number }[] }>("/api/notes/tags").then((r) => r.data.tags),
  stats: () => client.get<NoteStats>("/api/notes/stats").then((r) => r.data),
};
