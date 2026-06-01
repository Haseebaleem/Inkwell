import rateLimit, { MemoryStore, type RateLimitRequestHandler } from "express-rate-limit";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const errorBody = {
  error: "TooManyRequests",
  message: "Too many requests. Please try again later.",
};

const loginStore = new MemoryStore();
const registerStore = new MemoryStore();

export const loginLimiter: RateLimitRequestHandler = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  store: loginStore,
  keyGenerator: (req) => `login:${req.ip ?? "unknown"}`,
  message: errorBody,
});

export const registerLimiter: RateLimitRequestHandler = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 3,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  store: registerStore,
  keyGenerator: (req) => `register:${req.ip ?? "unknown"}`,
  message: errorBody,
});

export function resetRateLimiters(): void {
  loginStore.resetAll();
  registerStore.resetAll();
}
