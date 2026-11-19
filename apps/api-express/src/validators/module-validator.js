import { AppError } from "../lib/app-error.js";
const statuses = new Set(["PLANNED", "ACTIVE", "COMPLETED", "ARCHIVED"]);
export function validateModuleId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1)
    throw new AppError(422, "VALIDATION_ERROR", "Invalid request.", [
      { field: "moduleId", message: "Must be a positive integer." },
    ]);
  return id;
}
export function validateModuleBody(body, creating = false) {
  if (!body || typeof body !== "object" || Array.isArray(body))
    throw new AppError(422, "VALIDATION_ERROR", "Invalid request.");
  const out = {},
    errors = [];
  for (const [key, max] of [
    ["code", 50],
    ["name", 200],
  ]) {
    if (body[key] !== undefined) {
      if (
        typeof body[key] !== "string" ||
        !body[key].trim() ||
        body[key].trim().length > max
      )
        errors.push({
          field: key,
          message: "Must be a valid non-empty string.",
        });
      else out[key] = body[key].trim();
    } else if (creating) errors.push({ field: key, message: "Required." });
  }
  for (const [key, min] of [
    ["plannedHours", 0],
    ["sequenceNo", 1],
  ]) {
    if (body[key] !== undefined) {
      if (!Number.isFinite(Number(body[key])) || Number(body[key]) < min)
        errors.push({
          field: key,
          message: "Must be a valid positive number.",
        });
      else out[key] = Number(body[key]);
    } else if (creating) errors.push({ field: key, message: "Required." });
  }
  if (body.description !== undefined)
    out.description =
      body.description === null ? null : String(body.description).trim();
  if (body.status !== undefined) {
    if (!statuses.has(body.status))
      errors.push({ field: "status", message: "Invalid status." });
    else out.status = body.status;
  }
  if (!creating && !Object.keys(out).length && !errors.length)
    errors.push({ field: "body", message: "At least one field is required." });
  if (errors.length)
    throw new AppError(422, "VALIDATION_ERROR", "Invalid request.", errors);
  return out;
}
