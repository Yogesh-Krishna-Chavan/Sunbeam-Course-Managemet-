import { useEffect, useState } from "react";
import ErrorMessage from "../../components/ErrorMessage";
import Loading from "../../components/Loading";
import PageHeader from "../../components/PageHeader";
import { getApiError } from "../../services/error-service";
import { getCompletionReport, getCourseTrackingReport, getPendingLogsReport, getWorkloadReport } from "../../services/report-service";

const reports = { workload: { title: "Staff workload", load: getWorkloadReport }, courses: { title: "Course tracking", load: getCourseTrackingReport }, pending: { title: "Pending logs", load: getPendingLogsReport }, completion: { title: "Completion summary", load: getCompletionReport } };
export default function ReportsPage() {
  const [selected, setSelected] = useState("workload"); const [data, setData] = useState(null); const [error, setError] = useState("");
  useEffect(() => { setData(null); setError(""); reports[selected].load().then(setData).catch((e) => setError(getApiError(e))); }, [selected]);
  const rows = Array.isArray(data) ? data : data ? [data] : []; const columns = rows.length ? Object.keys(rows[0]) : [];
  return <><PageHeader title="Reports" description="Operational workload, course delivery, pending log, and completion reports." /><div className="btn-group mb-4">{Object.entries(reports).map(([key, report]) => <button key={key} className={`btn btn-${selected === key ? "primary" : "outline-primary"}`} onClick={() => setSelected(key)}>{report.title}</button>)}</div><ErrorMessage message={error} />{!data && !error ? <Loading label="Loading report..." /> : <section className="card shadow-sm"><div className="card-body"><h2 className="h5">{reports[selected].title}</h2><div className="table-responsive"><table className="table"><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{columns.map((column) => <td key={column}>{String(row[column] ?? "—")}</td>)}</tr>)}{!rows.length && <tr><td className="text-muted py-4">No data available.</td></tr>}</tbody></table></div></div></section>}</>;
}
