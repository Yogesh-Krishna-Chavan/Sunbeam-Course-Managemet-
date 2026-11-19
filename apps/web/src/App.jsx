import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";
import AssignmentsPage from "./pages/admin/AssignmentsPage";
import CoursesPage from "./pages/admin/CoursesPage";
import ModulesPage from "./pages/admin/ModulesPage";
import ReportsPage from "./pages/admin/ReportsPage";
import ScheduleImportsPage from "./pages/admin/ScheduleImportsPage";
import SchedulesPage from "./pages/admin/SchedulesPage";
import DailyLogsPage from "./pages/DailyLogsPage";
import AddStaff from "./pages/staff/AddStaff";
import EditStaff from "./pages/staff/EditStaff";
import StaffDetails from "./pages/staff/StaffDetails";
import StaffList from "./pages/staff/StaffList";
import WorkspacePage from "./pages/staff/WorkspacePage";
import Login from "./pages/Login";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route element={<RoleRoute role="ADMIN" />}>
            <Route path="/admin/staff" element={<StaffList />} />
            <Route path="/admin/staff/add" element={<AddStaff />} />
            <Route path="/admin/staff/:staffId/edit" element={<EditStaff />} />
            <Route path="/admin/staff/:staffId" element={<StaffDetails />} />
            <Route path="/admin/courses" element={<CoursesPage />} />
            <Route path="/admin/courses/:courseId/modules" element={<ModulesPage />} />
            <Route path="/admin/assignments" element={<AssignmentsPage />} />
            <Route path="/admin/schedules" element={<SchedulesPage />} />
            <Route path="/admin/schedule-imports" element={<ScheduleImportsPage />} />
            <Route path="/admin/daily-logs" element={<DailyLogsPage />} />
            <Route path="/admin/reports" element={<ReportsPage />} />
          </Route>
          <Route element={<RoleRoute role="STAFF" />}>
            <Route path="/staff/workspace" element={<WorkspacePage />} />
            <Route path="/staff/daily-logs" element={<DailyLogsPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/admin/staff" replace />} />
    </Routes>
  );
}
