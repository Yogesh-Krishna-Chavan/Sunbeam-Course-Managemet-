import { AppError } from "../lib/app-error.js";

const allowedStatuses = new Set(["PLANNED", "ACTIVE", "COMPLETED", "ARCHIVED"]);

export function validateCourseId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new AppError(422, "VALIDATION_ERROR", "Invalid request.", [
      { field: "courseId", message: "Must be a positive integer." },
    ]);
  }
  return id;
}

export function validateCourseBody(body, { creating = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body))
    throw new AppError(422, "VALIDATION_ERROR", "Invalid request.");
  const allowed = new Set([
    "code",
    "name",
    "description",
    "startDate",
    "endDate",
    "status",
  ]);
  const details = [];
  for (const field of Object.keys(body))
    if (!allowed.has(field))
      details.push({ field, message: "Field is not allowed." });
  const result = {};
  for (const [field, max] of [
    ["code", 50],
    ["name", 200],
  ]) {
    if (body[field] !== undefined) {
      if (
        typeof body[field] !== "string" ||
        !body[field].trim() ||
        body[field].trim().length > max
      )
        details.push({
          field,
          message: `Must be a non-empty string up to ${max} characters.`,
        });
      else result[field] = body[field].trim();
    } else if (creating) details.push({ field, message: "Required." });
  }
  for (const field of ["startDate", "endDate"]) {
    if (body[field] !== undefined) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(body[field]))
        details.push({ field, message: "Must use YYYY-MM-DD." });
      else result[field] = body[field];
    } else if (creating) details.push({ field, message: "Required." });
  }
  if (result.startDate && result.endDate && result.endDate < result.startDate)
    details.push({
      field: "endDate",
      message: "Must be on or after startDate.",
    });
  if (body.description !== undefined)
    result.description =
      body.description === null ? null : String(body.description).trim();
  if (body.status !== undefined) {
    if (!allowedStatuses.has(body.status))
      details.push({ field: "status", message: "Invalid status." });
    else result.status = body.status;
  }
  if (!creating && !Object.keys(result).length && !details.length)
    details.push({ field: "body", message: "At least one field is required." });
  if (details.length)
    throw new AppError(422, "VALIDATION_ERROR", "Invalid request.", details);
  return result;
}
