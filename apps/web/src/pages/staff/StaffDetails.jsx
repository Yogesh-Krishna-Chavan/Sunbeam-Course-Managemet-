import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import ErrorMessage from "../../components/ErrorMessage";
import Loading from "../../components/Loading";
import Notice from "../../components/Notice";
import StatusBadge from "../../components/StatusBadge";
import { getApiError } from "../../services/error-service";
import { getStaffById } from "../../services/staff-service";

export default function StaffDetails() {
  const { staffId } = useParams(); const location = useLocation();
  const [staff, setStaff] = useState(null); const [error, setError] = useState("");
  useEffect(() => { getStaffById(staffId).then(setStaff).catch((requestError) => setError(getApiError(requestError))); }, [staffId]);
  if (error) return <ErrorMessage message={error} />;
  if (!staff) return <Loading label="Loading staff member..." />;
  return <><div className="d-flex justify-content-between align-items-center mb-4"><h1 className="h3 mb-0">Staff details</h1><Link className="btn btn-outline-primary" to={`/admin/staff/${staffId}/edit`}>Edit staff</Link></div><Notice message={location.state?.notice} /><section className="card shadow-sm"><div className="card-body"><dl className="row mb-0"><dt className="col-sm-3">Name</dt><dd className="col-sm-9">{staff.firstName} {staff.lastName}</dd><dt className="col-sm-3">Email</dt><dd className="col-sm-9">{staff.email}</dd><dt className="col-sm-3">Employee code</dt><dd className="col-sm-9">{staff.employeeCode}</dd><dt className="col-sm-3">Designation</dt><dd className="col-sm-9">{staff.designation || "—"}</dd><dt className="col-sm-3">Phone</dt><dd className="col-sm-9">{staff.phone || "—"}</dd><dt className="col-sm-3">Status</dt><dd className="col-sm-9"><StatusBadge isActive={staff.isActive} /></dd></dl></div></section></>;
}
