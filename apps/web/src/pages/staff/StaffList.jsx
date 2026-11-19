import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ErrorMessage from "../../components/ErrorMessage";
import Loading from "../../components/Loading";
import Notice from "../../components/Notice";
import Pagination from "../../components/Pagination";
import { getApiError } from "../../services/error-service";
import { deleteStaff, getStaff } from "../../services/staff-service";

export default function StaffList() {
  const [filters, setFilters] = useState({ page: 1, pageSize: 10, search: "", isActive: "" });
  const [result, setResult] = useState({ data: [], meta: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setResult(await getStaff(filters)); } catch (requestError) { setError(getApiError(requestError)); } finally { setLoading(false); }
  }, [filters]);
  useEffect(() => { load(); }, [load]);

  function updateFilter(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value, page: 1 }));
  }
  async function removeStaff(staff) {
    if (!window.confirm(`Permanently delete ${staff.firstName} ${staff.lastName}?`)) return;
    try {
      await deleteStaff(staff.id);
      setNotice("Staff member deleted successfully."); load();
    } catch (requestError) { setError(getApiError(requestError)); }
  }

  return <>
    <div className="d-flex justify-content-between align-items-center mb-4"><div><h1 className="h3 mb-1">Staff management</h1><p className="text-muted mb-0">Create, update, and manage staff accounts.</p></div><Link className="btn btn-primary" to="/admin/staff/add">Add staff</Link></div>
    <Notice message={notice} /><ErrorMessage message={error} />
    <section className="card shadow-sm"><div className="card-body">
      <div className="row g-3 mb-4"><div className="col-md-9"><label className="form-label" htmlFor="search">Search</label><input id="search" name="search" className="form-control" placeholder="Name or email" value={filters.search} onChange={updateFilter} /></div>
      <div className="col-md-3"><label className="form-label" htmlFor="pageSize">Rows</label><select id="pageSize" name="pageSize" className="form-select" value={filters.pageSize} onChange={updateFilter}><option value="10">10</option><option value="20">20</option><option value="50">50</option></select></div></div>
      {loading ? <Loading label="Loading staff..." /> : <><div className="table-responsive"><table className="table table-hover"><thead><tr><th>Name</th><th>Email</th><th>Employee code</th><th className="text-end">Actions</th></tr></thead><tbody>{result.data.length ? result.data.map((staff) => <tr key={staff.id}><td>{staff.firstName} {staff.lastName}</td><td>{staff.email}</td><td>{staff.employeeCode}</td><td className="text-end"><Link className="btn btn-sm btn-outline-primary me-2" to={`/admin/staff/${staff.id}`}>View</Link><Link className="btn btn-sm btn-outline-secondary me-2" to={`/admin/staff/${staff.id}/edit`}>Edit</Link><button className="btn btn-sm btn-outline-danger" type="button" onClick={() => removeStaff(staff)}>Delete</button></td></tr>) : <tr><td colSpan="4" className="text-center text-muted py-4">No staff members found.</td></tr>}</tbody></table></div><Pagination meta={result.meta} onPageChange={(page) => setFilters((current) => ({ ...current, page }))} /></>}
    </div></section>
  </>;
}
