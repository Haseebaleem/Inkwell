import type { ErrorRequestHandler, Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { env } from "../config/env";
import { logger } from "../config/logger";

export class HttpError extends Error {
  status: number;
  code: string;
  details?: Record<string, unknown>;

  constructor(status: number, code: string, message: string, details?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.code = code;
    if (details !== undefined) this.details = details;
  }
}

export const notFoundHandler = (req: Request, res: Response, _next: NextFunction): void => {
  res.status(404).json({
    error: "NotFound",
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
};

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    const details = err.flatten().fieldErrors;
    logger.warn(`ValidationError on ${req.method} ${req.originalUrl}`);
    res.status(400).json({
      error: "ValidationError",
      message: "Request validation failed",
      details,
    });
    return;
  }

  if (err instanceof HttpError) {
    if (err.status >= 500) {
      logger.error(`${err.code} on ${req.method} ${req.originalUrl}: ${err.message}`);
    } else {
      logger.warn(`${err.code} on ${req.method} ${req.originalUrl}: ${err.message}`);
    }
    res.status(err.status).json({
      error: err.code,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  const isDuplicateKey =
    typeof err === "object" && err !== null && (err as { code?: number }).code === 11000;
  if (isDuplicateKey) {
    res.status(409).json({
      error: "Conflict",
      message: "A record with that value already exists",
    });
    return;
  }

  const message = err instanceof Error ? err.message : "Unknown error";
  const stack = err instanceof Error ? err.stack : undefined;
  logger.error(`Unhandled error on ${req.method} ${req.originalUrl}: ${message}`, { stack });

  res.status(500).json({
    error: "InternalServerError",
    message: env.NODE_ENV === "production" ? "Something went wrong" : message,
  });
};
