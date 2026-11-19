import { AppError } from "../lib/app-error.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const editableFields = new Set([
  "email",
  "password",
  "employeeCode",
  "firstName",
  "lastName",
  "phone",
  "designation",
  "isActive",
]);

function nonEmptyString(value, field, maxLength, details, required = false) {
  if (value === undefined && !required) return undefined;
  if (typeof value !== "string" || !value.trim()) {
    details.push({ field, message: "Must be a non-empty string." });
    return undefined;
  }
  const normalized = value.trim();
  if (normalized.length > maxLength)
    details.push({
      field,
      message: `Must not exceed ${maxLength} characters.`,
    });
  return normalized;
}

function normalizeStaffBody(body, { creating }) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(422, "VALIDATION_ERROR", "Invalid request.", [
      { field: "body", message: "Must be a JSON object." },
    ]);
  }
  const details = [];
  const result = {};
  for (const field of Object.keys(body)) {
    if (!editableFields.has(field))
      details.push({ field, message: "Field is not allowed." });
  }
  const email = nonEmptyString(body.email, "email", 254, details, creating);
  if (email && !emailPattern.test(email))
    details.push({ field: "email", message: "Must be a valid email address." });
  if (email) result.email = email.toLowerCase();

  if (body.password !== undefined || creating) {
    if (
      typeof body.password !== "string" ||
      body.password.length < 12 ||
      body.password.length > 128
    ) {
      details.push({
        field: "password",
        message: "Must be between 12 and 128 characters.",
      });
    } else result.password = body.password;
  }
  for (const [input, output, length] of [
    ["employeeCode", "employeeCode", 50],
    ["firstName", "firstName", 100],
    ["lastName", "lastName", 100],
  ]) {
    const value = nonEmptyString(body[input], input, length, details, creating);
    if (value) result[output] = value;
  }
  for (const [input, output, length] of [
    ["phone", "phone", 30],
    ["designation", "designation", 120],
  ]) {
    if (body[input] === null) result[output] = null;
    else {
      const value = nonEmptyString(body[input], input, length, details, false);
      if (value !== undefined) result[output] = value;
    }
  }
  if (body.isActive !== undefined) {
    if (typeof body.isActive !== "boolean")
      details.push({ field: "isActive", message: "Must be a boolean." });
    else result.isActive = body.isActive;
  }
  if (!creating && Object.keys(result).length === 0 && details.length === 0) {
    details.push({
      field: "body",
      message: "At least one editable field is required.",
    });
  }
  if (details.length)
    throw new AppError(422, "VALIDATION_ERROR", "Invalid request.", details);
  return result;
}

export const validateCreateStaff = (body) =>
  normalizeStaffBody(body, { creating: true });
export const validateUpdateStaff = (body) =>
  normalizeStaffBody(body, { creating: false });

export function validateId(rawId) {
  if (
    !/^\d+$/.test(rawId) ||
    Number(rawId) < 1 ||
    !Number.isSafeInteger(Number(rawId))
  ) {
    throw new AppError(422, "VALIDATION_ERROR", "Invalid request.", [
      { field: "staffId", message: "Must be a positive integer." },
    ]);
  }
  return Number(rawId);
}

export function validateListQuery(query) {
  const page = query.page === undefined ? 1 : Number(query.page);
  const pageSize = query.pageSize === undefined ? 20 : Number(query.pageSize);
  const isActive =
    query.isActive === undefined
      ? undefined
      : query.isActive === "true"
        ? true
        : query.isActive === "false"
          ? false
          : null;
  const search =
    query.search === undefined ? undefined : String(query.search).trim();
  const details = [];
  if (!Number.isSafeInteger(page) || page < 1)
    details.push({ field: "page", message: "Must be a positive integer." });
  if (!Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100)
    details.push({
      field: "pageSize",
      message: "Must be an integer from 1 to 100.",
    });
  if (isActive === null)
    details.push({ field: "isActive", message: "Must be true or false." });
  if (search !== undefined && search.length > 100)
    details.push({
      field: "search",
      message: "Must not exceed 100 characters.",
    });
  if (details.length)
    throw new AppError(422, "VALIDATION_ERROR", "Invalid request.", details);
  return { page, pageSize, isActive, search: search || undefined };
}
