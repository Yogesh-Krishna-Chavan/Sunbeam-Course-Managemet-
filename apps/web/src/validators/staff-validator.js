const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateStaff(values, { isNew }) {
  const errors = {};
  const required = ["employeeCode", "firstName", "lastName"];

  required.forEach((field) => {
    if (!values[field]?.trim()) errors[field] = "This field is required.";
  });
  if (!values.email?.trim()) errors.email = "Email is required.";
  else if (!emailPattern.test(values.email.trim())) errors.email = "Enter a valid email address.";

  if (isNew && !values.password) errors.password = "Password is required.";
  if (values.password && values.password.length < 12) {
    errors.password = "Password must contain at least 12 characters.";
  }
  if (values.password !== values.confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }
  return errors;
}

// Keep confirmPassword strictly in the browser: it is never sent to either API.
export function toStaffPayload(values, { isNew }) {
  const payload = {
    employeeCode: values.employeeCode.trim(),
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim().toLowerCase(),
    phone: values.phone.trim() || null,
    designation: values.designation.trim() || null,
  };
  if (isNew || values.password) payload.password = values.password;
  return payload;
}
