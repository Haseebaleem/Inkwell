import { startMemoryMongo, stopMemoryMongo } from "./setup";

import request from "supertest";
import mongoose from "mongoose";
import type { Express } from "express";

let app: Express;

beforeAll(async () => {
  const uri = await startMemoryMongo();
  await mongoose.connect(uri);

  // Import after env vars are set
  const { createApp } = await import("../src/app");
  app = createApp();
});

afterAll(async () => {
  await mongoose.disconnect();
  await stopMemoryMongo();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    const col = collections[key];
    if (col) await col.deleteMany({});
  }
  const { resetRateLimiters } = await import("../src/middleware/rateLimit");
  resetRateLimiters();
});

const validRegisterBody = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  password: "Sup3rSecret!",
};

async function registerUser(overrides: Partial<typeof validRegisterBody> = {}) {
  return request(app)
    .post("/api/auth/register")
    .send({ ...validRegisterBody, ...overrides });
}

async function loginUser(email: string, password: string) {
  return request(app).post("/api/auth/login").send({ email, password });
}

describe("POST /api/auth/register", () => {
  test("creates a user with a hashed password and returns tokens", async () => {
    const res = await registerUser();
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      email: "ada@example.com",
      name: "Ada Lovelace",
    });
    expect(typeof res.body.accessToken).toBe("string");
    expect(typeof res.body.refreshToken).toBe("string");
    expect(res.body.user.passwordHash).toBeUndefined();

    const { User } = await import("../src/models/User");
    const stored = await User.findOne({ email: "ada@example.com" });
    expect(stored).not.toBeNull();
    expect(stored?.passwordHash).not.toBe(validRegisterBody.password);
    expect(stored?.passwordHash?.length).toBeGreaterThan(20);
  });

  test("rejects duplicate email", async () => {
    await registerUser();
    const res = await registerUser();
    expect(res.status).toBe(409);
    expect(res.body.error).toBe("Conflict");
  });

  test("rejects weak password", async () => {
    const res = await registerUser({ password: "weak" });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("ValidationError");
    expect(res.body.details).toHaveProperty("password");
  });
});

describe("POST /api/auth/login", () => {
  test("returns tokens for valid credentials", async () => {
    await registerUser();
    const res = await loginUser(validRegisterBody.email, validRegisterBody.password);
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
    expect(res.body.user.email).toBe(validRegisterBody.email);
  });

  test("rejects wrong password", async () => {
    await registerUser();
    const res = await loginUser(validRegisterBody.email, "WrongPass1!");
    expect(res.status).toBe(401);
    expect(res.body.error).toBe("Unauthorized");
  });

  test("rate-limits after 5 attempts", async () => {
    await registerUser();
    // Five wrong-password attempts should be allowed (401), 6th should be rate-limited (429)
    for (let i = 0; i < 5; i++) {
      const r = await loginUser(validRegisterBody.email, "WrongPass1!");
      expect(r.status).toBe(401);
    }
    const sixth = await loginUser(validRegisterBody.email, "WrongPass1!");
    expect(sixth.status).toBe(429);
  });
});

describe("POST /api/auth/refresh", () => {
  test("rotates token pair on success", async () => {
    const reg = await registerUser();
    const oldRefresh = reg.body.refreshToken as string;

    const res = await request(app).post("/api/auth/refresh").send({ refreshToken: oldRefresh });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
    expect(res.body.refreshToken).not.toBe(oldRefresh);
  });

  test("rejects the old refresh token after rotation", async () => {
    const reg = await registerUser();
    const oldRefresh = reg.body.refreshToken as string;

    const first = await request(app).post("/api/auth/refresh").send({ refreshToken: oldRefresh });
    expect(first.status).toBe(200);

    const replay = await request(app).post("/api/auth/refresh").send({ refreshToken: oldRefresh });
    expect(replay.status).toBe(401);
  });
});

describe("POST /api/auth/logout", () => {
  test("invalidates the supplied refresh token", async () => {
    const reg = await registerUser();
    const access = reg.body.accessToken as string;
    const refresh = reg.body.refreshToken as string;

    const out = await request(app)
      .post("/api/auth/logout")
      .set("Authorization", `Bearer ${access}`)
      .send({ refreshToken: refresh });
    expect(out.status).toBe(204);

    // After logout, refresh token must not work
    const after = await request(app).post("/api/auth/refresh").send({ refreshToken: refresh });
    expect(after.status).toBe(401);
  });
});

describe("GET /api/auth/me", () => {
  test("returns the user profile without password fields", async () => {
    const reg = await registerUser();
    const access = reg.body.accessToken as string;

    const res = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${access}`);
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({
      email: validRegisterBody.email,
      name: validRegisterBody.name,
    });
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.user.refreshTokens).toBeUndefined();
  });

  test("rejects invalid token", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer not-a-real-token");
    expect(res.status).toBe(401);
    expect(res.body.error).toBe("Unauthorized");
  });
});
