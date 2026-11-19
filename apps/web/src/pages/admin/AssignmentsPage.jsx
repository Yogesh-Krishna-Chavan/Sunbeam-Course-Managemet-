import { useEffect, useState } from "react";
import ErrorMessage from "../../components/ErrorMessage";
import { TextField } from "../../components/Field";
import Loading from "../../components/Loading";
import Notice from "../../components/Notice";
import PageHeader from "../../components/PageHeader";
import { createAssignment, deleteAssignment, getAssignments } from "../../services/assignment-service";
import { getCourses } from "../../services/course-service";
import { getApiError } from "../../services/error-service";
import { getStaff } from "../../services/staff-service";

const blank = { staffId: "", courseId: "", moduleId: "", assignedFrom: "", assignedTo: "", assignmentRole: "INSTRUCTOR" };
export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState([]); const [staff, setStaff] = useState([]); const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(blank); const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [error, setError] = useState(""); const [notice, setNotice] = useState("");
  async function load() { setLoading(true); try { const [assignmentData, staffData, courseData] = await Promise.all([getAssignments(), getStaff({ pageSize: 100 }), getCourses({ pageSize: 100 })]); setAssignments(assignmentData); setStaff(staffData.data); setCourses(courseData.data); } catch (e) { setError(getApiError(e)); } finally { setLoading(false); } }
  useEffect(() => { load(); }, []);
  function change(e) { setForm((value) => ({ ...value, [e.target.name]: e.target.value })); }
  async function submit(e) { e.preventDefault(); setSaving(true); try { await createAssignment({ ...form, staffId: Number(form.staffId), courseId: Number(form.courseId), moduleId: form.moduleId ? Number(form.moduleId) : null, assignedTo: form.assignedTo || null }); setNotice("Staff assignment created."); setForm(blank); load(); } catch (error) { setError(getApiError(error)); } finally { setSaving(false); } }
  async function remove(item) { if (!window.confirm("Permanently delete this assignment?")) return; try { await deleteAssignment(item.id); setNotice("Assignment deleted."); load(); } catch (e) { setError(getApiError(e)); } }
  const staffOptions = [{ value: "", label: "Choose staff" }, ...staff.map((item) => ({ value: item.id, label: `${item.firstName} ${item.lastName} (${item.employeeCode})` }))];
  const courseOptions = [{ value: "", label: "Choose course" }, ...courses.map((item) => ({ value: item.id, label: `${item.code} — ${item.name}` }))];
  return <><PageHeader title="Staff assignments" description="Assign staff members to courses or a specific module." /><Notice message={notice} /><ErrorMessage message={error} />
    <div className="row g-4"><div className="col-lg-4"><section className="card shadow-sm"><div className="card-body"><h2 className="h5">New assignment</h2><form className="row g-3" onSubmit={submit}><TextField label="Staff member" name="staffId" value={form.staffId} onChange={change} options={staffOptions} required /><TextField label="Course" name="courseId" value={form.courseId} onChange={change} options={courseOptions} required /><TextField label="Module ID (optional)" name="moduleId" type="number" value={form.moduleId} onChange={change} /><TextField label="Role" name="assignmentRole" value={form.assignmentRole} onChange={change} options={["INSTRUCTOR", "COORDINATOR", "ASSISTANT"].map((value) => ({ value, label: value }))} /><TextField label="Assigned from" name="assignedFrom" type="date" value={form.assignedFrom} onChange={change} required /><TextField label="Assigned to" name="assignedTo" type="date" value={form.assignedTo} onChange={change} /><div><button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Create assignment"}</button></div></form></div></section></div>
    <div className="col-lg-8"><section className="card shadow-sm"><div className="card-body">{loading ? <Loading label="Loading assignments..." /> : <div className="table-responsive"><table className="table"><thead><tr><th>ID</th><th>Staff</th><th>Course</th><th>Module</th><th>Dates</th><th /></tr></thead><tbody>{assignments.map((item) => <tr key={item.id}><td>{item.id}</td><td>{item.staffId}</td><td>{item.courseId}</td><td>{item.moduleId || "All"}</td><td>{item.assignedFrom} – {item.assignedTo || "Open"}</td><td><button className="btn btn-sm btn-outline-danger" onClick={() => remove(item)}>Delete</button></td></tr>)}{!assignments.length && <tr><td colSpan="6" className="text-center text-muted py-4">No assignments found.</td></tr>}</tbody></table></div>}</div></section></div></div></>;
}
