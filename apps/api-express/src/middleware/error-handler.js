import { AppError } from "../lib/app-error.js";
import { sendError } from "../lib/response.js";

export function notFound(_req, _res, next) {
  next(new AppError(404, "NOT_FOUND", "Resource not found."));
}

export function errorHandler(error, _req, res, _next) {
  if (error?.code === "ER_DUP_ENTRY") {
    return sendError(
      res,
      new AppError(
        409,
        "DUPLICATE_RESOURCE",
        "A record with one of those unique values already exists.",
      ),
    );
  }
  if (error?.code === "ER_NO_REFERENCED_ROW_2") {
    return sendError(
      res,
      new AppError(
        422,
        "INVALID_REFERENCE",
        "A referenced record does not exist.",
      ),
    );
  }
  if (error instanceof AppError) return sendError(res, error);
  return sendError(res, error);
}
