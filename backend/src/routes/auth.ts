import { Router } from "express";
import { register, login, refresh, logout, me } from "../controllers/authController";
import { validateBody } from "../middleware/validate";
import { requireAuth } from "../middleware/auth";
import { loginLimiter, registerLimiter } from "../middleware/rateLimit";
import { registerSchema, loginSchema, refreshSchema, logoutSchema } from "../validators/auth";

const router = Router();

router.post("/register", registerLimiter, validateBody(registerSchema), register);
router.post("/login", loginLimiter, validateBody(loginSchema), login);
router.post("/refresh", validateBody(refreshSchema), refresh);
router.post("/logout", requireAuth, validateBody(logoutSchema), logout);
router.get("/me", requireAuth, me);

export default router;
