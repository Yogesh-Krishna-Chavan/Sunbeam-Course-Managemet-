import { Navigate, Outlet } from "react-router-dom";
import { getCurrentUser } from "../lib/session";

export default function RoleRoute({ role }) {
  return getCurrentUser()?.role === role ? <Outlet /> : <Navigate to="/login" replace />;
}
