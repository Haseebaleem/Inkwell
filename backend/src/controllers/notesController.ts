import type { Request, Response } from "express";
import { Types, type FilterQuery } from "mongoose";
import { Note, type NoteDoc } from "../models/Note";
import { HttpError } from "../middleware/error";
import { listNotesQuery, type CreateNoteInput, type UpdateNoteInput } from "../validators/notes";

function ownerId(req: Request): Types.ObjectId {
  if (!req.user) throw new HttpError(401, "Unauthorized", "Not authenticated");
  return new Types.ObjectId(req.user.sub);
}

// Unknown or foreign ids both answer 404, so ids of other users' notes leak nothing.
async function findOwnNote(req: Request) {
  const { id } = req.params;
  if (!id || !Types.ObjectId.isValid(id)) throw new HttpError(404, "NotFound", "Note not found");
  const note = await Note.findOne({ _id: id, owner: ownerId(req) });
  if (!note) throw new HttpError(404, "NotFound", "Note not found");
  return note;
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function listNotes(req: Request, res: Response): Promise<void> {
  const { view, q, tag, page, limit } = listNotesQuery.parse(req.query);
  const filter: FilterQuery<NoteDoc> = { owner: ownerId(req) };

  if (view === "trash") filter.trashedAt = { $ne: null };
  else {
    filter.trashedAt = null;
    filter.archived = view === "archived";
    if (view === "pinned") filter.pinned = true;
  }
  if (tag) filter.tags = tag;
  if (q) {
    const re = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ title: re }, { content: re }, { tags: re }];
  }

  const sort: Record<string, 1 | -1> =
    view === "trash" ? { trashedAt: -1 } : { pinned: -1, updatedAt: -1 };

  const [notes, total] = await Promise.all([
    Note.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Note.countDocuments(filter),
  ]);
  res.json({ notes, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}

export async function getNote(req: Request, res: Response): Promise<void> {
  res.json({ note: await findOwnNote(req) });
}

export async function createNote(req: Request, res: Response): Promise<void> {
  const body = req.body as CreateNoteInput;
  const note = await Note.create({ ...body, owner: ownerId(req) });
  res.status(201).json({ note });
}

export async function updateNote(req: Request, res: Response): Promise<void> {
  const note = await findOwnNote(req);
  if (note.trashedAt) throw new HttpError(409, "Conflict", "Restore the note before editing it");
  Object.assign(note, req.body as UpdateNoteInput);
  // An archived note is never pinned; pinning brings it back from the archive.
  if ((req.body as UpdateNoteInput).archived === true) note.pinned = false;
  if ((req.body as UpdateNoteInput).pinned === true) note.archived = false;
  await note.save();
  res.json({ note });
}

export async function trashNote(req: Request, res: Response): Promise<void> {
  const note = await findOwnNote(req);
  note.trashedAt = note.trashedAt ?? new Date();
  note.pinned = false;
  await note.save();
  res.json({ note });
}

export async function restoreNote(req: Request, res: Response): Promise<void> {
  const note = await findOwnNote(req);
  note.trashedAt = null;
  await note.save();
  res.json({ note });
}

export async function deleteNote(req: Request, res: Response): Promise<void> {
  const note = await findOwnNote(req);
  if (!note.trashedAt) throw new HttpError(409, "Conflict", "Move the note to the trash first");
  await note.deleteOne();
  res.status(204).end();
}

export async function emptyTrash(req: Request, res: Response): Promise<void> {
  const { deletedCount } = await Note.deleteMany({ owner: ownerId(req), trashedAt: { $ne: null } });
  res.json({ deleted: deletedCount });
}

export async function listTags(req: Request, res: Response): Promise<void> {
  const tags = await Note.aggregate<{ tag: string; count: number }>([
    { $match: { owner: ownerId(req), trashedAt: null } },
    { $unwind: "$tags" },
    { $group: { _id: "$tags", count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $project: { _id: 0, tag: "$_id", count: 1 } },
  ]);
  res.json({ tags });
}

export async function noteStats(req: Request, res: Response): Promise<void> {
  const owner = ownerId(req);
  const [active, pinned, archived, trashed, recent, tagCount] = await Promise.all([
    Note.countDocuments({ owner, trashedAt: null, archived: false }),
    Note.countDocuments({ owner, trashedAt: null, pinned: true }),
    Note.countDocuments({ owner, trashedAt: null, archived: true }),
    Note.countDocuments({ owner, trashedAt: { $ne: null } }),
    Note.find({ owner, trashedAt: null, archived: false }).sort({ updatedAt: -1 }).limit(5),
    Note.distinct("tags", { owner, trashedAt: null }).then((t) => t.length),
  ]);
  res.json({ stats: { active, pinned, archived, trashed, tags: tagCount }, recent });
}
