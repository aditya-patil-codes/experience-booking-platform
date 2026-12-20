import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors";

export const notFound: RequestHandler = (_req, res) => {
  res
    .status(404)
    .json({ error: { code: "NOT_FOUND", message: "Route not found" } });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid input",
        details: err.issues.map((i) => ({
          path: i.path.map(String).join("."),
          message: i.message
        }))
      }
    });
    return;
  }

  if (err instanceof AppError) {
    res
      .status(err.status)
      .json({ error: { code: err.code, message: err.message } });
    return;
  }

  // Thrown by the body parsers when a request is bigger than its limit
  if ((err as { type?: string } | null)?.type === "entity.too.large") {
    res.status(413).json({ error: { code: "TOO_LARGE", message: "This file is too large" } });
    return;
  }

  // Prisma unique-constraint violation (e.g. email already exists)
  if (
    typeof err === "object" &&
    err !== null &&
    (err as { code?: string }).code === "P2002"
  ) {
    res
      .status(409)
      .json({
        error: { code: "CONFLICT", message: "Resource already exists" }
      });
    return;
  }

  console.error(err);
  res
    .status(500)
    .json({ error: { code: "INTERNAL", message: "Something went wrong" } });
};
