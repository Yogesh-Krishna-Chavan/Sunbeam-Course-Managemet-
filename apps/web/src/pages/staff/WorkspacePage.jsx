import { useEffect, useState } from "react";
import ErrorMessage from "../../components/ErrorMessage";
import Loading from "../../components/Loading";
import PageHeader from "../../components/PageHeader";
import { getApiError } from "../../services/error-service";
import { getDashboard, getMyAssignments, getMySchedules, getToday } from "../../services/workspace-service";

export default function WorkspacePage() {
  const [data, setData] = useState(null); const [error, setError] = useState("");
  useEffect(() => { Promise.all([getDashboard(), getToday(), getMyAssignments(), getMySchedules()]).then(([dashboard, today, assignments, schedules]) => setData({ dashboard, today, assignments, schedules })).catch((e) => setError(getApiError(e))); }, []);
  if (error) return <ErrorMessage message={error} />;
  if (!data) return <Loading label="Loading your workspace..." />;
  const cards = [{ label: "Active assignments", value: data.dashboard.activeAssignments }, { label: "Today's schedules", value: data.dashboard.todaySchedules }, { label: "Logs needing action", value: data.dashboard.pendingLogs }];
  return <><PageHeader title="My workspace" description="Your current workload, assigned courses, and scheduled sessions." /><div className="row g-3 mb-4">{cards.map((card) => <div className="col-md-4" key={card.label}><div className="card shadow-sm"><div className="card-body"><div className="text-muted">{card.label}</div><div className="display-6">{card.value}</div></div></div></div>)}</div>
    <div className="row g-4"><div className="col-lg-6"><section className="card shadow-sm"><div className="card-body"><h2 className="h5">Today's work</h2><ul className="list-group list-group-flush">{data.today.map((item) => <li className="list-group-item px-0" key={item.id}><strong>{item.courseName}</strong>{item.moduleName && ` — ${item.moduleName}`}<br /><small>{new Date(item.startsAt).toLocaleString()} · {item.location || "No location"}</small></li>)}{!data.today.length && <li className="list-group-item px-0 text-muted">No scheduled work today.</li>}</ul></div></section></div>
    <div className="col-lg-6"><section className="card shadow-sm"><div className="card-body"><h2 className="h5">My assignments</h2><ul className="list-group list-group-flush">{data.assignments.map((item) => <li className="list-group-item px-0" key={item.id}><strong>{item.courseCode}</strong>{item.moduleCode && ` — ${item.moduleCode}`}<br /><small>{item.assignmentRole} from {item.assignedFrom}</small></li>)}{!data.assignments.length && <li className="list-group-item px-0 text-muted">No active assignments.</li>}</ul></div></section></div></div>
    <section className="card shadow-sm mt-4"><div className="card-body"><h2 className="h5">My schedules</h2><div className="table-responsive"><table className="table mb-0"><thead><tr><th>When</th><th>Course</th><th>Module</th><th>Location</th><th>Status</th></tr></thead><tbody>{data.schedules.map((item) => <tr key={item.id}><td>{new Date(item.startsAt).toLocaleString()}</td><td>{item.courseCode}</td><td>{item.moduleCode || "—"}</td><td>{item.location || "—"}</td><td>{item.status}</td></tr>)}</tbody></table></div></div></section></>;
}
