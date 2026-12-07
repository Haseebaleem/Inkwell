import { startMemoryMongo, stopMemoryMongo } from "./setup";

import request from "supertest";
import mongoose from "mongoose";
import type { Express } from "express";

let app: Express;

beforeAll(async () => {
  const uri = await startMemoryMongo();
  await mongoose.connect(uri);
  const { createApp } = await import("../src/app");
  app = createApp();
});

afterAll(async () => {
  await mongoose.disconnect();
  await stopMemoryMongo();
});

afterEach(async () => {
  for (const col of Object.values(mongoose.connection.collections)) await col.deleteMany({});
  const { resetRateLimiters } = await import("../src/middleware/rateLimit");
  resetRateLimiters();
});

let n = 0;
async function token(): Promise<string> {
  n += 1;
  const res = await request(app)
    .post("/api/auth/register")
    .send({ name: `User ${n}`, email: `u${n}@example.com`, password: "Sup3rSecret!" });
  return res.body.accessToken as string;
}

const auth = (t: string) => ({ Authorization: `Bearer ${t}` });

async function create(t: string, body: Record<string, unknown>) {
  const res = await request(app).post("/api/notes").set(auth(t)).send(body);
  expect(res.status).toBe(201);
  return res.body.note as { id: string; [k: string]: unknown };
}

describe("notes API", () => {
  test("requires authentication", async () => {
    expect((await request(app).get("/api/notes")).status).toBe(401);
  });

  test("creates a note with normalised, de-duplicated tags", async () => {
    const t = await token();
    const note = await create(t, { title: "  Hello  ", content: "# Hi", tags: ["Work", "work", "ideas"] });
    expect(note.title).toBe("Hello");
    expect(note.tags).toEqual(["work", "ideas"]);
    expect(note.owner).toBeUndefined();
    expect(typeof note.id).toBe("string");
  });

  test("rejects invalid input and unknown fields", async () => {
    const t = await token();
    expect((await request(app).post("/api/notes").set(auth(t)).send({ title: "x".repeat(201) })).status).toBe(400);
    expect((await request(app).post("/api/notes").set(auth(t)).send({ tags: ["#bad!"] })).status).toBe(400);
    expect((await request(app).post("/api/notes").set(auth(t)).send({ owner: "someone" })).status).toBe(400);
    expect((await request(app).get("/api/notes?view=nope").set(auth(t))).status).toBe(400);
  });

  test("lists pinned first and filters by view, tag and search", async () => {
    const t = await token();
    await create(t, { title: "Groceries", content: "milk, eggs", tags: ["home"] });
    const pinned = await create(t, { title: "Roadmap", content: "Q1 goals", tags: ["work"], pinned: true });
    const archived = await create(t, { title: "Old idea", content: "archived thing" });
    await request(app).patch(`/api/notes/${archived.id}`).set(auth(t)).send({ archived: true });

    const all = await request(app).get("/api/notes").set(auth(t));
    expect(all.body.total).toBe(2);
    expect(all.body.notes[0].id).toBe(pinned.id);

    expect((await request(app).get("/api/notes?view=pinned").set(auth(t))).body.total).toBe(1);
    expect((await request(app).get("/api/notes?view=archived").set(auth(t))).body.notes[0].title).toBe("Old idea");
    expect((await request(app).get("/api/notes?tag=home").set(auth(t))).body.notes[0].title).toBe("Groceries");
    expect((await request(app).get("/api/notes?q=EGGS").set(auth(t))).body.total).toBe(1);
    // Regex characters are matched literally.
    expect((await request(app).get("/api/notes?q=.*").set(auth(t))).body.total).toBe(0);
  });

  test("pinning un-archives and archiving un-pins", async () => {
    const t = await token();
    const note = await create(t, { title: "A", pinned: true });
    const a = await request(app).patch(`/api/notes/${note.id}`).set(auth(t)).send({ archived: true });
    expect(a.body.note).toMatchObject({ archived: true, pinned: false });
    const p = await request(app).patch(`/api/notes/${note.id}`).set(auth(t)).send({ pinned: true });
    expect(p.body.note).toMatchObject({ archived: false, pinned: true });
  });

  test("trash, restore and permanent delete", async () => {
    const t = await token();
    const note = await create(t, { title: "Temp" });
    expect((await request(app).delete(`/api/notes/${note.id}`).set(auth(t))).status).toBe(409);

    const trashed = await request(app).post(`/api/notes/${note.id}/trash`).set(auth(t));
    expect(trashed.body.note.trashedAt).not.toBeNull();
    expect((await request(app).get("/api/notes").set(auth(t))).body.total).toBe(0);
    expect((await request(app).get("/api/notes?view=trash").set(auth(t))).body.total).toBe(1);
    expect((await request(app).patch(`/api/notes/${note.id}`).set(auth(t)).send({ title: "x" })).status).toBe(409);

    await request(app).post(`/api/notes/${note.id}/restore`).set(auth(t));
    expect((await request(app).get("/api/notes").set(auth(t))).body.total).toBe(1);

    await request(app).post(`/api/notes/${note.id}/trash`).set(auth(t));
    expect((await request(app).delete(`/api/notes/${note.id}`).set(auth(t))).status).toBe(204);
    expect((await request(app).get(`/api/notes/${note.id}`).set(auth(t))).status).toBe(404);
  });

  test("empty trash only removes trashed notes", async () => {
    const t = await token();
    const a = await create(t, { title: "a" });
    await create(t, { title: "b" });
    await request(app).post(`/api/notes/${a.id}/trash`).set(auth(t));
    const res = await request(app).delete("/api/notes/trash").set(auth(t));
    expect(res.body.deleted).toBe(1);
    expect((await request(app).get("/api/notes").set(auth(t))).body.total).toBe(1);
  });

  test("another user's note is invisible (404) and untouchable", async () => {
    const owner = await token();
    const other = await token();
    const note = await create(owner, { title: "Private" });
    expect((await request(app).get(`/api/notes/${note.id}`).set(auth(other))).status).toBe(404);
    expect((await request(app).patch(`/api/notes/${note.id}`).set(auth(other)).send({ title: "pwned" })).status).toBe(404);
    expect((await request(app).post(`/api/notes/${note.id}/trash`).set(auth(other))).status).toBe(404);
    expect((await request(app).get("/api/notes").set(auth(other))).body.total).toBe(0);
    expect((await request(app).get("/api/notes/not-an-id").set(auth(other))).status).toBe(404);
  });

  test("tags and stats", async () => {
    const t = await token();
    await create(t, { title: "1", tags: ["work", "ideas"], pinned: true });
    await create(t, { title: "2", tags: ["work"] });
    const tags = await request(app).get("/api/notes/tags").set(auth(t));
    expect(tags.body.tags).toEqual([
      { tag: "work", count: 2 },
      { tag: "ideas", count: 1 },
    ]);
    const stats = await request(app).get("/api/notes/stats").set(auth(t));
    expect(stats.body.stats).toEqual({ active: 2, pinned: 1, archived: 0, trashed: 0, tags: 2 });
    expect(stats.body.recent).toHaveLength(2);
  });
});
