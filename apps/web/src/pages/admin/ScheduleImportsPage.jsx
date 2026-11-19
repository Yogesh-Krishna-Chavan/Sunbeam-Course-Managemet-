import { useState } from "react";
import ErrorMessage from "../../components/ErrorMessage";
import Loading from "../../components/Loading";
import Notice from "../../components/Notice";
import PageHeader from "../../components/PageHeader";
import { getApiError } from "../../services/error-service";
import { commitScheduleImport, getScheduleImport, uploadScheduleFile, validateScheduleImport } from "../../services/import-service";

export default function ScheduleImportsPage() {
  const [file, setFile] = useState(null); const [job, setJob] = useState(null); const [loading, setLoading] = useState(false); const [error, setError] = useState(""); const [notice, setNotice] = useState("");
  async function upload(e) { e.preventDefault(); if (!file) { setError("Choose an Excel file first."); return; } setLoading(true); setError(""); try { const result = await uploadScheduleFile(file); setJob(await getScheduleImport(result.id)); setNotice("File uploaded. Review and validate the rows before committing."); } catch (err) { setError(getApiError(err)); } finally { setLoading(false); } }
  async function update(action) { if (!job) return; setLoading(true); try { const result = action === "validate" ? await validateScheduleImport(job.id) : await commitScheduleImport(job.id); if (action === "validate") { setJob(await getScheduleImport(result.id)); setNotice("Import rows revalidated."); } else setNotice(`Import committed: ${result.committedRows} schedules created.`); } catch (err) { setError(getApiError(err)); } finally { setLoading(false); } }
  function validationText(row) {
    const value = row.validationErrors ?? row.errors;
    if (Array.isArray(value)) return value.join(", ");
    if (typeof value === "string") {
      try { return JSON.parse(value).join(", "); } catch { return value; }
    }
    return row.isValid ? "Valid" : "Invalid";
  }
  return <><PageHeader title="Schedule imports" description="Upload an Excel workbook, review imported rows, validate them, then commit valid schedules." /><Notice message={notice} /><ErrorMessage message={error} />
    <section className="card shadow-sm mb-4"><div className="card-body"><form className="d-flex flex-wrap gap-3 align-items-end" onSubmit={upload}><div><label className="form-label" htmlFor="schedule-file">Excel file (.xlsx or .xls)</label><input className="form-control" id="schedule-file" type="file" accept=".xlsx,.xls" onChange={(e) => setFile(e.target.files[0] || null)} /></div><button className="btn btn-primary" disabled={loading}>{loading ? "Uploading..." : "Upload schedule"}</button></form></div></section>
    {loading && <Loading label="Processing import..." />}{job && <section className="card shadow-sm"><div className="card-body"><div className="d-flex flex-wrap justify-content-between gap-3 mb-3"><div><h2 className="h5 mb-1">{job.originalFilename || job.filename || "Schedule import"}</h2><span className="text-muted">{job.validRows} valid / {job.invalidRows} invalid / {job.totalRows} total</span></div><div><button className="btn btn-outline-primary me-2" disabled={loading} onClick={() => update("validate")}>Validate rows</button><button className="btn btn-success" disabled={loading || Number(job.invalidRows) > 0} onClick={() => update("commit")}>Commit valid schedules</button></div></div><div className="table-responsive"><table className="table"><thead><tr><th>Row</th><th>Assignment</th><th>Starts</th><th>Ends</th><th>Validation</th></tr></thead><tbody>{(job.rows || []).map((row) => <tr key={row.id || row.rowNumber}><td>{row.rowNumber}</td><td>{row.assignmentId}</td><td>{row.startsAt}</td><td>{row.endsAt}</td><td>{validationText(row)}</td></tr>)}</tbody></table></div></div></section>}</>;
}
