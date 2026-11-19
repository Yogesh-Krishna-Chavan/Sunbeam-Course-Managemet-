import { describe, expect, it } from "vitest";
import { toStaffPayload, validateStaff } from "./staff-validator";

const validValues = { employeeCode: "SUN-1", firstName: "Asha", lastName: "Patil", email: "ASHA@sunbeam.local", phone: "", designation: "Trainer", password: "secure-password", confirmPassword: "secure-password" };

describe("staff form validation", () => {
  it("requires a password for a new staff member", () => {
    expect(validateStaff({ ...validValues, password: "", confirmPassword: "" }, { isNew: true }).password).toBe("Password is required.");
  });
  it("does not put confirmPassword in the API payload", () => {
    expect(toStaffPayload(validValues, { isNew: true })).toEqual(expect.not.objectContaining({ confirmPassword: expect.anything() }));
  });
});
