import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getAccessToken, getCurrentUser } from "../lib/session";

export default function ProtectedRoute() {
  const location = useLocation();
  const [, setSessionVersion] = useState(0);
  const user = getCurrentUser();
  useEffect(() => {
    const refresh = () => setSessionVersion((version) => version + 1);
    window.addEventListener("sunbeam:session-expired", refresh);
    return () => window.removeEventListener("sunbeam:session-expired", refresh);
  }, []);
  if (!getAccessToken()) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}
