// Idempotent demo data: the demo account and a set of sample notes.
// Notes are created only when the demo account has none, so edits survive restarts.
import mongoose from "mongoose";
import { connectDb } from "./config/db";
import { logger } from "./config/logger";
import { User } from "./models/User";
import { Note } from "./models/Note";
import { hashPassword } from "./utils/password";

const DEMO = { email: "demo@inkwell.local", name: "Demo Writer", password: process.env.DEMO_PASSWORD ?? "Demo12345" };

const NOTES: { title: string; content: string; tags: string[]; pinned?: boolean; archived?: boolean }[] = [
  {
    title: "Welcome to Inkwell",
    pinned: true,
    tags: ["getting started"],
    content: `Inkwell is a fast, private place for your notes.

## What you can do
- [x] Write in **Markdown** and switch to *Preview*
- [x] Pin important notes so they stay on top
- [x] Tag notes and filter by tag
- [ ] Archive what you are done with, trash what you don't need

> Notes save automatically while you type. Press **Ctrl/⌘ + S** to save right away.`,
  },
  {
    title: "Q1 product roadmap",
    pinned: true,
    tags: ["work", "planning"],
    content: `## Goals
1. Ship offline mode
2. Cut cold start below 1s
3. Launch team spaces (beta)

| Theme | Owner | Status |
|---|---|---|
| Offline | Sara | In progress |
| Performance | Ali | Planned |
| Teams | Omar | Research |`,
  },
  {
    title: "Debounced autosave in React",
    tags: ["dev", "react"],
    content: `Save 700 ms after the last keystroke, one request at a time, sending only changed fields.

\`\`\`ts
useEffect(() => {
  const t = setTimeout(save, 700);
  return () => clearTimeout(t);
}, [draft]);
\`\`\`

Flush on unmount so nothing is lost when the user navigates away.`,
  },
  {
    title: "Book notes: Deep Work",
    tags: ["reading"],
    content: `- Schedule deep work in blocks of 90 minutes
- Embrace boredom: don't reach for the phone at every pause
- **Shutdown ritual** at the end of the day`,
  },
  {
    title: "Weekend groceries",
    tags: ["home"],
    content: `- [ ] Eggs
- [ ] Greek yoghurt
- [x] Coffee beans
- [ ] Spinach`,
  },
  {
    title: "MongoDB index checklist",
    tags: ["dev", "database"],
    content: `Every list query starts with the **owner**, so compound indexes lead with \`owner\`:

\`\`\`js
{ owner: 1, trashedAt: 1, archived: 1, pinned: -1, updatedAt: -1 }
\`\`\``,
  },
  {
    title: "Trip ideas 2025",
    archived: true,
    tags: ["travel"],
    content: "Hunza in spring, Istanbul in autumn.",
  },
];

export async function seedDemo(): Promise<void> {
  let user = await User.findOne({ email: DEMO.email });
  if (!user) {
    user = await User.create({ email: DEMO.email, name: DEMO.name, passwordHash: await hashPassword(DEMO.password) });
    logger.info(`Seed: created ${DEMO.email}`);
  }
  if ((await Note.countDocuments({ owner: user._id })) > 0) {
    logger.info("Seed: demo notes exist");
    return;
  }
  // Oldest first, so the welcome note ends up most recently edited.
  for (const n of [...NOTES].reverse()) await Note.create({ ...n, owner: user._id });
  logger.info(`Seed: created ${NOTES.length} demo notes`);
}

if (require.main === module) {
  connectDb()
    .then(async () => {
      // Production connects with autoIndex off; build the indexes here, once per deploy.
      await Promise.all([User.syncIndexes(), Note.syncIndexes()]);
      await seedDemo();
    })
    .then(() => mongoose.disconnect())
    .catch(async (err) => {
      logger.error(`Seed failed: ${err instanceof Error ? err.message : String(err)}`);
      await mongoose.disconnect();
      process.exit(1);
    });
}
