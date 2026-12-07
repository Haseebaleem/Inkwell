import { Schema, model, Types, type HydratedDocument, type Model } from "mongoose";

export interface NoteDoc {
  owner: Types.ObjectId;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  archived: boolean;
  /** Set when the note is moved to the trash; null while it is active. */
  trashedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type NoteHydrated = HydratedDocument<NoteDoc>;
export type NoteModel = Model<NoteDoc>;

export const NOTE_LIMITS = {
  title: 200,
  content: 100_000,
  tags: 20,
  tag: 32,
} as const;

const noteSchema = new Schema<NoteDoc, NoteModel>(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, default: "", trim: true, maxlength: NOTE_LIMITS.title },
    content: { type: String, default: "", maxlength: NOTE_LIMITS.content },
    tags: { type: [String], default: [] },
    pinned: { type: Boolean, default: false },
    archived: { type: Boolean, default: false },
    trashedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        const r = ret as Record<string, unknown>;
        r.id = String(r._id);
        delete r._id;
        delete r.__v;
        delete r.owner;
        return r;
      },
    },
  },
);

// Every list query filters by owner first, then by view, then sorts.
noteSchema.index({ owner: 1, trashedAt: 1, archived: 1, pinned: -1, updatedAt: -1 });
noteSchema.index({ owner: 1, tags: 1 });

export const Note = model<NoteDoc, NoteModel>("Note", noteSchema);
