import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ErrorMessage from "../../components/ErrorMessage";
import { TextAreaField, TextField } from "../../components/Field";
import Loading from "../../components/Loading";
import Notice from "../../components/Notice";
import PageHeader from "../../components/PageHeader";
import Pagination from "../../components/Pagination";
import { createCourse, deleteCourse, getCourses, updateCourse } from "../../services/course-service";
import { getApiError } from "../../services/error-service";

const blank = { code: "", name: "", description: "", startDate: "", endDate: "", status: "PLANNED" };
const statuses = ["PLANNED", "ACTIVE", "COMPLETED", "ARCHIVED"].map((value) => ({ value, label: value }));

export default function CoursesPage() {
  const [filters, setFilters] = useState({ page: 1, pageSize: 10, search: "", status: "" });
  const [result, setResult] = useState({ data: [], meta: null });
  const [form, setForm] = useState(blank); const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false);
  const [error, setError] = useState(""); const [notice, setNotice] = useState("");
  async function load() { setLoading(true); try { setResult(await getCourses({ ...filters, ...(filters.search ? {} : { search: undefined }), ...(filters.status ? {} : { status: undefined }) })); } catch (e) { setError(getApiError(e)); } finally { setLoading(false); } }
  useEffect(() => { load(); }, [filters.page, filters.pageSize, filters.search, filters.status]);
  function change(event) { setForm((value) => ({ ...value, [event.target.name]: event.target.value })); }
  async function submit(event) {
    event.preventDefault(); setSaving(true); setError("");
    try { editingId ? await updateCourse(editingId, form) : await createCourse(form); setNotice(editingId ? "Course updated." : "Course created."); setForm(blank); setEditingId(null); load(); }
    catch (e) { setError(getApiError(e)); } finally { setSaving(false); }
  }
  async function remove(course) {
    if (!window.confirm(`Permanently delete ${course.name}?`)) return;
    try { await deleteCourse(course.id); setNotice("Course deleted."); load(); } catch (e) { setError(getApiError(e)); }
  }
  function edit(course) { setEditingId(course.id); setForm({ ...blank, ...course, description: course.description || "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }
  return <><PageHeader title="Courses" description="Create and manage course plans." />
    <Notice message={notice} /><ErrorMessage message={error} />
    <div className="row g-4"><div className="col-lg-4"><section className="card shadow-sm"><div className="card-body"><h2 className="h5">{editingId ? "Edit course" : "Add course"}</h2>
      <form className="row g-3" onSubmit={submit}><TextField label="Course code" name="code" value={form.code} onChange={change} required /><TextField label="Course name" name="name" value={form.name} onChange={change} required /><TextField label="Start date" name="startDate" type="date" value={form.startDate} onChange={change} required /><TextField label="End date" name="endDate" type="date" value={form.endDate} onChange={change} required /><TextField label="Status" name="status" value={form.status} onChange={change} options={statuses} /><TextAreaField label="Description" name="description" value={form.description} onChange={change} /><div><button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : editingId ? "Save course" : "Create course"}</button>{editingId && <button className="btn btn-link" type="button" onClick={() => { setEditingId(null); setForm(blank); }}>Cancel</button>}</div></form>
    </div></section></div><div className="col-lg-8"><section className="card shadow-sm"><div className="card-body"><div className="row g-2 mb-3"><div className="col-md-7"><input className="form-control" placeholder="Search course name or code" value={filters.search} onChange={(e) => setFilters((x) => ({ ...x, search: e.target.value, page: 1 }))} /></div><div className="col-md-5"><select className="form-select" value={filters.status} onChange={(e) => setFilters((x) => ({ ...x, status: e.target.value, page: 1 }))}><option value="">All statuses</option>{statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></div></div>
      {loading ? <Loading label="Loading courses..." /> : <><div className="table-responsive"><table className="table table-hover"><thead><tr><th>Code</th><th>Name</th><th>Dates</th><th>Status</th><th /></tr></thead><tbody>{result.data.map((course) => <tr key={course.id}><td>{course.code}</td><td><Link to={`/admin/courses/${course.id}/modules`}>{course.name}</Link></td><td>{course.startDate} – {course.endDate}</td><td>{course.status}</td><td className="text-end"><button className="btn btn-sm btn-outline-secondary me-2" onClick={() => edit(course)}>Edit</button><button className="btn btn-sm btn-outline-danger" onClick={() => remove(course)}>Delete</button></td></tr>)}{!result.data.length && <tr><td colSpan="5" className="text-center text-muted py-4">No courses found.</td></tr>}</tbody></table></div><Pagination meta={result.meta} onPageChange={(page) => setFilters((x) => ({ ...x, page }))} /></>}
    </div></section></div></div></>;
}
