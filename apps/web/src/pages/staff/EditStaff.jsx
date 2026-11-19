import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ErrorMessage from "../../components/ErrorMessage";
import Loading from "../../components/Loading";
import StaffForm from "../../components/StaffForm";
import { getApiError } from "../../services/error-service";
import { getStaffById, updateStaff } from "../../services/staff-service";
import { toStaffPayload } from "../../validators/staff-validator";

export default function EditStaff() {
  const { staffId } = useParams(); const navigate = useNavigate();
  const [staff, setStaff] = useState(null); const [error, setError] = useState("");
  useEffect(() => { getStaffById(staffId).then(setStaff).catch((requestError) => setError(getApiError(requestError))); }, [staffId]);
  async function submit(values) { try { await updateStaff(staffId, toStaffPayload(values, { isNew: false })); navigate(`/admin/staff/${staffId}`, { state: { notice: "Staff member updated successfully." } }); } catch (requestError) { throw new Error(getApiError(requestError)); } }
  if (error) return <ErrorMessage message={error} />;
  if (!staff) return <Loading label="Loading staff member..." />;
  return <><h1 className="h3 mb-4">Edit staff member</h1><section className="card shadow-sm"><div className="card-body"><StaffForm initialValues={staff} isNew={false} onSubmit={submit} submitLabel="Save changes" /></div></section></>;
}
