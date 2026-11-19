import { useNavigate } from "react-router-dom";
import StaffForm from "../../components/StaffForm";
import { getApiError } from "../../services/error-service";
import { createStaff } from "../../services/staff-service";
import { toStaffPayload } from "../../validators/staff-validator";

export default function AddStaff() {
  const navigate = useNavigate();
  async function submit(values) {
    try { const staff = await createStaff(toStaffPayload(values, { isNew: true })); navigate(`/admin/staff/${staff.id}`, { state: { notice: "Staff member created successfully." } }); }
    catch (error) { throw new Error(getApiError(error)); }
  }
  return <><h1 className="h3 mb-4">Add staff member</h1><section className="card shadow-sm"><div className="card-body"><StaffForm isNew onSubmit={submit} submitLabel="Create staff" /></div></section></>;
}
