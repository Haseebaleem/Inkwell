import { Router, type NextFunction, type Request, type Response, type RequestHandler } from "express";
import {
  createNote,
  deleteNote,
  emptyTrash,
  getNote,
  listNotes,
  listTags,
  noteStats,
  restoreNote,
  trashNote,
  updateNote,
} from "../controllers/notesController";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { createNoteSchema, updateNoteSchema } from "../validators/notes";

// Express 4 does not forward rejected promises to the error handler.
const wrap =
  (fn: (req: Request, res: Response) => Promise<void>): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

const router = Router();
router.use(requireAuth);

router.get("/", wrap(listNotes));
router.get("/tags", wrap(listTags));
router.get("/stats", wrap(noteStats));
router.delete("/trash", wrap(emptyTrash));
router.post("/", validateBody(createNoteSchema), wrap(createNote));
router.get("/:id", wrap(getNote));
router.patch("/:id", validateBody(updateNoteSchema), wrap(updateNote));
router.post("/:id/trash", wrap(trashNote));
router.post("/:id/restore", wrap(restoreNote));
router.delete("/:id", wrap(deleteNote));

export default router;
