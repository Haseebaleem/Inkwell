import mongoose from "mongoose";
import { env } from "./env";
import { logger } from "./logger";

export async function connectDb(uri: string = env.MONGODB_URI): Promise<typeof mongoose> {
  mongoose.set("strictQuery", true);
  const conn = await mongoose.connect(uri, {
    autoIndex: env.NODE_ENV !== "production",
    // Serverless-friendly: fail fast instead of hanging, keep few sockets per instance.
    serverSelectionTimeoutMS: 8000,
    maxPoolSize: 5,
  });
  logger.info(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

export async function disconnectDb(): Promise<void> {
  await mongoose.disconnect();
}

export function dbStatus(): "connected" | "disconnected" {
  return mongoose.connection.readyState === 1 ? "connected" : "disconnected";
}
