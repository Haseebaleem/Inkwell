import { z } from "zod";
import { NOTE_LIMITS } from "../models/Note";

const tag = z
  .string()
  .trim()
  .toLowerCase()
  .min(1)
  .max(NOTE_LIMITS.tag)
  .regex(/^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u, "Tags may contain letters, numbers, spaces, - and _");

const tags = z
  .array(tag)
  .max(NOTE_LIMITS.tags)
  .transform((list) => Array.from(new Set(list)));

export const createNoteSchema = z
  .object({
    title: z.string().trim().max(NOTE_LIMITS.title).default(""),
    content: z.string().max(NOTE_LIMITS.content).default(""),
    tags: tags.default([]),
    pinned: z.boolean().default(false),
  })
  .strict();

export const updateNoteSchema = z
  .object({
    title: z.string().trim().max(NOTE_LIMITS.title),
    content: z.string().max(NOTE_LIMITS.content),
    tags,
    pinned: z.boolean(),
    archived: z.boolean(),
  })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, "Nothing to update");

export const listNotesQuery = z.object({
  view: z.enum(["all", "pinned", "archived", "trash"]).default("all"),
  q: z.string().trim().max(100).optional(),
  tag: tag.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type CreateNoteInput = z.infer<typeof createNoteSchema>;
export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;
