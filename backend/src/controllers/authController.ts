import type { Request, Response, NextFunction } from "express";
import { User } from "../models/User";
import { hashPassword, verifyPassword } from "../utils/password";
import { issueTokenPair, verifyRefreshToken } from "../utils/jwt";
import { HttpError } from "../middleware/error";
import type { RegisterInput, LoginInput, RefreshInput, LogoutInput } from "../validators/auth";

function publicUser(u: { _id: unknown; email: string; name: string; createdAt: Date }) {
  return {
    id: String(u._id),
    email: u.email,
    name: u.name,
    createdAt: u.createdAt,
  };
}

export async function register(
  req: Request<unknown, unknown, RegisterInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      throw new HttpError(409, "Conflict", "An account with that email already exists");
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({ name, email, passwordHash });

    const tokens = issueTokenPair({ sub: String(user._id), email: user.email });
    user.refreshTokens.push({ token: tokens.refreshToken, createdAt: new Date() });
    await user.save();

    res.status(201).json({
      user: publicUser(user),
      ...tokens,
    });
  } catch (err) {
    next(err);
  }
}

export async function login(
  req: Request<unknown, unknown, LoginInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      throw new HttpError(401, "Unauthorized", "Invalid email or password");
    }

    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      throw new HttpError(401, "Unauthorized", "Invalid email or password");
    }

    const tokens = issueTokenPair({ sub: String(user._id), email: user.email });
    user.refreshTokens.push({ token: tokens.refreshToken, createdAt: new Date() });
    await user.save();

    res.status(200).json({
      user: publicUser(user),
      ...tokens,
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(
  req: Request<unknown, unknown, RefreshInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { refreshToken } = req.body;

    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new HttpError(401, "Unauthorized", "Invalid or expired refresh token");
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      throw new HttpError(401, "Unauthorized", "User not found");
    }

    const idx = user.refreshTokens.findIndex((rt) => rt.token === refreshToken);
    if (idx === -1) {
      throw new HttpError(401, "Unauthorized", "Refresh token not recognized");
    }

    user.refreshTokens.splice(idx, 1);

    const tokens = issueTokenPair({ sub: String(user._id), email: user.email });
    user.refreshTokens.push({ token: tokens.refreshToken, createdAt: new Date() });
    await user.save();

    res.status(200).json(tokens);
  } catch (err) {
    next(err);
  }
}

export async function logout(
  req: Request<unknown, unknown, LogoutInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.sub;
    if (!userId) {
      throw new HttpError(401, "Unauthorized", "Authentication required");
    }

    const { refreshToken } = req.body;
    const user = await User.findById(userId);
    if (!user) {
      throw new HttpError(401, "Unauthorized", "User not found");
    }

    const before = user.refreshTokens.length;
    user.refreshTokens = user.refreshTokens.filter((rt) => rt.token !== refreshToken);
    if (user.refreshTokens.length !== before) {
      await user.save();
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.sub;
    if (!userId) {
      throw new HttpError(401, "Unauthorized", "Authentication required");
    }
    const user = await User.findById(userId).lean();
    if (!user) {
      throw new HttpError(404, "NotFound", "User not found");
    }
    res.status(200).json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}
