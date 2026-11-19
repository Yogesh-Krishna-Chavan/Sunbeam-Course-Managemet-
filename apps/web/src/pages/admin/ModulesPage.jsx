import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ErrorMessage from "../../components/ErrorMessage";
import { TextAreaField, TextField } from "../../components/Field";
import Loading from "../../components/Loading";
import Notice from "../../components/Notice";
import PageHeader from "../../components/PageHeader";
import { createModule, deleteModule, getCourse, getModules, updateModule } from "../../services/course-service";
import { getApiError } from "../../services/error-service";

const blank = { code: "", name: "", description: "", plannedHours: "", sequenceNo: "", status: "PLANNED" };
const statuses = ["PLANNED", "ACTIVE", "COMPLETED", "ARCHIVED"].map((value) => ({ value, label: value }));
export default function ModulesPage() {
  const { courseId } = useParams(); const [course, setCourse] = useState(null); const [modules, setModules] = useState([]);
  const [form, setForm] = useState(blank); const [editingId, setEditingId] = useState(null); const [error, setError] = useState(""); const [notice, setNotice] = useState(""); const [saving, setSaving] = useState(false);
  async function load() { try { const [courseData, moduleData] = await Promise.all([getCourse(courseId), getModules(courseId)]); setCourse(courseData); setModules(moduleData); } catch (e) { setError(getApiError(e)); } }
  useEffect(() => { load(); }, [courseId]);
  function change(e) { setForm((value) => ({ ...value, [e.target.name]: e.target.value })); }
  async function submit(e) { e.preventDefault(); setSaving(true); try { const payload = { ...form, plannedHours: Number(form.plannedHours), sequenceNo: Number(form.sequenceNo) }; editingId ? await updateModule(editingId, payload) : await createModule(courseId, payload); setNotice(editingId ? "Module updated." : "Module created."); setEditingId(null); setForm(blank); load(); } catch (error) { setError(getApiError(error)); } finally { setSaving(false); } }
  async function remove(module) { if (!window.confirm(`Permanently delete ${module.name}?`)) return; try { await deleteModule(module.id); setNotice("Module deleted."); load(); } catch (e) { setError(getApiError(e)); } }
  if (!course) return error ? <ErrorMessage message={error} /> : <Loading label="Loading course..." />;
  return <><PageHeader title={`Modules: ${course.name}`} description="Plan the modules delivered within this course." actions={<Link className="btn btn-outline-secondary" to="/admin/courses">Back to courses</Link>} /><Notice message={notice} /><ErrorMessage message={error} />
    <div className="row g-4"><div className="col-lg-4"><section className="card shadow-sm"><div className="card-body"><h2 className="h5">{editingId ? "Edit module" : "Add module"}</h2><form className="row g-3" onSubmit={submit}><TextField label="Module code" name="code" value={form.code} onChange={change} required /><TextField label="Module name" name="name" value={form.name} onChange={change} required /><TextField label="Planned hours" name="plannedHours" type="number" value={form.plannedHours} onChange={change} required /><TextField label="Sequence" name="sequenceNo" type="number" value={form.sequenceNo} onChange={change} required /><TextField label="Status" name="status" value={form.status} onChange={change} options={statuses} /><TextAreaField label="Description" name="description" value={form.description} onChange={change} /><div><button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save module"}</button>{editingId && <button className="btn btn-link" type="button" onClick={() => { setEditingId(null); setForm(blank); }}>Cancel</button>}</div></form></div></section></div>
    <div className="col-lg-8"><section className="card shadow-sm"><div className="card-body"><div className="table-responsive"><table className="table"><thead><tr><th>#</th><th>Code</th><th>Name</th><th>Hours</th><th>Status</th><th /></tr></thead><tbody>{modules.map((module) => <tr key={module.id}><td>{module.sequenceNo}</td><td>{module.code}</td><td>{module.name}</td><td>{module.plannedHours}</td><td>{module.status}</td><td className="text-end"><button className="btn btn-sm btn-outline-secondary me-2" onClick={() => { setEditingId(module.id); setForm({ ...blank, ...module, description: module.description || "" }); }}>Edit</button><button className="btn btn-sm btn-outline-danger" onClick={() => remove(module)}>Delete</button></td></tr>)}{!modules.length && <tr><td colSpan="6" className="text-center text-muted py-4">No modules created yet.</td></tr>}</tbody></table></div></div></section></div></div></>;
}
