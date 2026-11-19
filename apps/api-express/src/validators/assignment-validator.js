import { AppError } from "../lib/app-error.js";
const invalid = () => {
  throw new AppError(422, "VALIDATION_ERROR", "Invalid request.");
};
const positive = (value) =>
  Number.isSafeInteger(Number(value)) && Number(value) > 0;
export function assignmentBody(body, creating) {
  if (!body || typeof body !== "object") invalid();
  const out = { ...body };
  if (
    creating &&
    (!positive(out.staffId) || !positive(out.courseId) || !out.assignedFrom)
  )
    invalid();
  if (out.staffId !== undefined && !positive(out.staffId)) invalid();
  if (out.courseId !== undefined && !positive(out.courseId)) invalid();
  if (
    out.moduleId !== undefined &&
    out.moduleId !== null &&
    !positive(out.moduleId)
  )
    invalid();
  if (out.assignedFrom && out.assignedTo && out.assignedTo < out.assignedFrom)
    invalid();
  return out;
}
export function scheduleBody(body, creating) {
  if (!body || typeof body !== "object") invalid();
  const out = { ...body };
  if (creating && (!positive(out.assignmentId) || !out.startsAt || !out.endsAt))
    invalid();
  if (out.assignmentId !== undefined && !positive(out.assignmentId)) invalid();
  if (
    out.startsAt &&
    out.endsAt &&
    new Date(out.endsAt) <= new Date(out.startsAt)
  )
    invalid();
  return out;
}
