from sqlalchemy import text
from sqlalchemy.orm import Session


class WorkspaceRepository:
    """Database queries used by the authenticated staff workspace."""

    def __init__(self, session: Session):
        self.session = session

    def find_staff_id(self, user_id: int) -> int | None:
        row = (
            self.session.execute(
                text("SELECT id FROM staff WHERE user_id=:user_id AND is_active=TRUE"),
                {"user_id": user_id},
            )
            .mappings()
            .first()
        )
        return row["id"] if row else None

    def dashboard_counts(self, staff_id: int) -> dict:
        def count(statement: str) -> int:
            return self.session.execute(text(statement), {"id": staff_id}).scalar() or 0

        return {
            "activeAssignments": count(
                "SELECT COUNT(*) FROM course_staff WHERE staff_id=:id AND is_active=TRUE"
            ),
            "todaySchedules": count(
                "SELECT COUNT(*) FROM schedules s JOIN course_staff cs ON cs.id=s.course_staff_id WHERE cs.staff_id=:id AND DATE(s.starts_at)=CURDATE() AND s.status='SCHEDULED'"
            ),
            "pendingLogs": count(
                "SELECT COUNT(*) FROM daily_logs WHERE staff_id=:id AND status IN ('DRAFT','REJECTED')"
            ),
        }

    def assignments(self, staff_id: int) -> list[dict]:
        rows = (
            self.session.execute(
                text(
                    "SELECT cs.id,cs.course_id AS courseId,cs.module_id AS moduleId,cs.assigned_from AS assignedFrom,cs.assigned_to AS assignedTo,cs.assignment_role AS assignmentRole,c.code AS courseCode,c.name AS courseName,m.code AS moduleCode,m.name AS moduleName FROM course_staff cs JOIN courses c ON c.id=cs.course_id LEFT JOIN modules m ON m.id=cs.module_id WHERE cs.staff_id=:id AND cs.is_active=TRUE ORDER BY cs.assigned_from DESC"
                ),
                {"id": staff_id},
            )
            .mappings()
            .all()
        )
        return [dict(row) for row in rows]

    def schedules(self, staff_id: int, *, today_only: bool = False) -> list[dict]:
        today = (
            "AND DATE(s.starts_at)=CURDATE() AND s.status='SCHEDULED'"
            if today_only
            else ""
        )
        columns = (
            "c.name AS courseName,m.name AS moduleName"
            if today_only
            else "s.status,c.code AS courseCode,m.code AS moduleCode"
        )
        rows = (
            self.session.execute(
                text(
                    f"SELECT s.id,s.starts_at AS startsAt,s.ends_at AS endsAt,s.location,s.session_type AS sessionType,{columns} FROM schedules s JOIN course_staff cs ON cs.id=s.course_staff_id JOIN courses c ON c.id=cs.course_id LEFT JOIN modules m ON m.id=cs.module_id WHERE cs.staff_id=:id {today} ORDER BY s.starts_at {'DESC' if not today_only else ''}"
                ),
                {"id": staff_id},
            )
            .mappings()
            .all()
        )
        return [dict(row) for row in rows]
