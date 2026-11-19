import { useState } from "react";
import { validateStaff } from "../validators/staff-validator";
import ErrorMessage from "./ErrorMessage";

const emptyValues = { employeeCode: "", firstName: "", lastName: "", email: "", phone: "", designation: "", password: "", confirmPassword: "" };

function formValues(values) {
  // MySQL returns NULL for optional fields. Controlled React inputs require a
  // string value, otherwise the edit screen logs a warning and can misbehave.
  return {
    ...emptyValues,
    ...values,
    phone: values.phone ?? "",
    designation: values.designation ?? "",
    password: "",
    confirmPassword: "",
  };
}

export default function StaffForm({ initialValues = emptyValues, isNew, onSubmit, submitLabel }) {
  const [values, setValues] = useState(() => formValues(initialValues));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");

  function change(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }
  async function submit(event) {
    event.preventDefault();
    const nextErrors = validateStaff(values, { isNew });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true); setServerError("");
    try { await onSubmit(values); } catch (error) { setServerError(error.message); } finally { setSaving(false); }
  }
  const field = (name, label, type = "text", required = false) => (
    <div className="col-md-6">
      <label className="form-label" htmlFor={name}>{label}{required && " *"}</label>
      <input id={name} name={name} type={type} className={`form-control ${errors[name] ? "is-invalid" : ""}`} value={values[name]} onChange={change} disabled={saving} />
      {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
    </div>
  );
  return <form noValidate onSubmit={submit}>
    <ErrorMessage message={serverError} />
    <div className="row g-3">
      {field("employeeCode", "Employee code", "text", true)}
      {field("designation", "Designation")}
      {field("firstName", "First name", "text", true)}
      {field("lastName", "Last name", "text", true)}
      {field("email", "Email", "email", true)}
      {field("phone", "Phone")}
      {field("password", isNew ? "Password" : "New password (optional)", "password", isNew)}
      {field("confirmPassword", "Confirm password", "password", isNew)}
    </div>
    <div className="mt-4"><button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving..." : submitLabel}</button></div>
  </form>;
}
