import express, { type Express, type Request, type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/auth";
import notesRoutes from "./routes/notes";
import { errorHandler, notFoundHandler } from "./middleware/error";
import { env } from "./config/env";
import { dbStatus } from "./config/db";

export function createApp(): Express {
  const app = express();

  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({ status: "ok", db: dbStatus() });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/notes", notesRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
