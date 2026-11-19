import { useEffect, useState } from "react";
import ErrorMessage from "../../components/ErrorMessage";
import { TextField } from "../../components/Field";
import Loading from "../../components/Loading";
import Notice from "../../components/Notice";
import PageHeader from "../../components/PageHeader";
import { cancelSchedule, createSchedule, getAssignments, getSchedules } from "../../services/assignment-service";
import { getApiError } from "../../services/error-service";

const blank = { assignmentId: "", startsAt: "", endsAt: "", location: "", sessionType: "LECTURE", status: "SCHEDULED" };
export default function SchedulesPage() {
  const [schedules, setSchedules] = useState([]); const [assignments, setAssignments] = useState([]); const [form, setForm] = useState(blank);
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [error, setError] = useState(""); const [notice, setNotice] = useState("");
  async function load() { setLoading(true); try { const [scheduleData, assignmentData] = await Promise.all([getSchedules(), getAssignments({ isActive: true })]); setSchedules(scheduleData); setAssignments(assignmentData); } catch (e) { setError(getApiError(e)); } finally { setLoading(false); } }
  useEffect(() => { load(); }, []);
  function change(e) { setForm((value) => ({ ...value, [e.target.name]: e.target.value })); }
  async function submit(e) { e.preventDefault(); setSaving(true); try { await createSchedule({ ...form, assignmentId: Number(form.assignmentId) }); setNotice("Schedule created."); setForm(blank); load(); } catch (error) { setError(getApiError(error)); } finally { setSaving(false); } }
  async function cancel(item) { if (!window.confirm("Cancel this schedule?")) return; try { await cancelSchedule(item.id); setNotice("Schedule cancelled."); load(); } catch (e) { setError(getApiError(e)); } }
  const assignmentOptions = [{ value: "", label: "Choose assignment" }, ...assignments.map((item) => ({ value: item.id, label: `#${item.id}: staff ${item.staffId}, course ${item.courseId}` }))];
  return <><PageHeader title="Schedules" description="Create and manage manually scheduled sessions." /><Notice message={notice} /><ErrorMessage message={error} />
    <div className="row g-4"><div className="col-lg-4"><section className="card shadow-sm"><div className="card-body"><h2 className="h5">New schedule</h2><form className="row g-3" onSubmit={submit}><TextField label="Assignment" name="assignmentId" value={form.assignmentId} onChange={change} options={assignmentOptions} required /><TextField label="Starts at" name="startsAt" type="datetime-local" value={form.startsAt} onChange={change} required /><TextField label="Ends at" name="endsAt" type="datetime-local" value={form.endsAt} onChange={change} required /><TextField label="Location" name="location" value={form.location} onChange={change} /><TextField label="Session type" name="sessionType" value={form.sessionType} onChange={change} options={["LECTURE", "LAB", "WORKSHOP", "MEETING"].map((value) => ({ value, label: value }))} /><div><button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Create schedule"}</button></div></form></div></section></div>
    <div className="col-lg-8"><section className="card shadow-sm"><div className="card-body">{loading ? <Loading label="Loading schedules..." /> : <div className="table-responsive"><table className="table"><thead><tr><th>Starts</th><th>Ends</th><th>Assignment</th><th>Location</th><th>Status</th><th /></tr></thead><tbody>{schedules.map((item) => <tr key={item.id}><td>{new Date(item.startsAt).toLocaleString()}</td><td>{new Date(item.endsAt).toLocaleString()}</td><td>#{item.assignmentId}</td><td>{item.location || "—"}</td><td>{item.status}</td><td>{item.status === "SCHEDULED" && <button className="btn btn-sm btn-outline-danger" onClick={() => cancel(item)}>Cancel</button>}</td></tr>)}{!schedules.length && <tr><td colSpan="6" className="text-center text-muted py-4">No schedules found.</td></tr>}</tbody></table></div>}</div></section></div></div></>;
}
