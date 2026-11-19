import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { clearSession, getCurrentUser } from "../lib/session";
import { logout } from "../services/auth-service";

export default function AppLayout() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const isAdmin = user?.role === "ADMIN";
  const links = isAdmin
    ? [
        ["/admin/staff", "Staff"],
        ["/admin/courses", "Courses"],
        ["/admin/assignments", "Assignments"],
        ["/admin/schedules", "Schedules"],
        ["/admin/schedule-imports", "Imports"],
        ["/admin/daily-logs", "Daily logs"],
        ["/admin/reports", "Reports"],
      ]
    : [
        ["/staff/workspace", "Workspace"],
        ["/staff/daily-logs", "Daily logs"],
      ];

  async function handleLogout() {
    try { await logout(); } catch { /* Stateless logout can safely continue offline. */ }
    clearSession();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <header className="app-topbar">
        <div className="container app-content d-flex align-items-center justify-content-between gap-3">
          <Link className="app-brand" to={isAdmin ? "/admin/staff" : "/staff/workspace"}>
            <span className="app-brand-mark">
              <img src="/logo.jpeg" alt="Sunbeam" />
            </span>
            <span>Sunbeam <small>CMS</small></span>
          </Link>
          <div className="d-flex align-items-center gap-3">
            <div className="text-end d-none d-sm-block">
              <div className="small fw-semibold">{user?.email}</div>
              <div className="app-role">{isAdmin ? "Administrator" : "Staff member"}</div>
            </div>
            <button className="btn btn-sm btn-light app-signout" type="button" onClick={handleLogout}>Sign out</button>
          </div>
        </div>
      </header>
      <div className="container app-content py-4">
        <div className="row g-4">
          <aside className="col-lg-3">
            <nav className="app-sidebar card border-0 shadow-sm" aria-label="Main navigation">
              <div className="card-body p-2">
                <div className="sidebar-label px-2 pt-2 pb-1">{isAdmin ? "Administration" : "My work"}</div>
                <div className="nav nav-pills flex-lg-column gap-1">
                  {links.map(([to, label]) => (
                    <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                      {label}
                    </NavLink>
                  ))}
                </div>
              </div>
            </nav>
          </aside>
          <main className="col-lg-9"><Outlet /></main>
        </div>
      </div>
    </div>
  );
}
