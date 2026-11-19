from sqlalchemy import func, select
from sqlalchemy.orm import Session
from app.models.assignment import CourseStaff, Schedule


class AssignmentRepository:
    def __init__(self, session: Session):
        self.session = session

    def assignment(self, id):
        return self.session.get(CourseStaff, id)

    def schedule(self, id):
        return self.session.get(Schedule, id)

    def list_assignments(self, staff_id=None, course_id=None, is_active=None):
        q = select(CourseStaff)
        if staff_id:
            q = q.where(CourseStaff.staff_id == staff_id)
        if course_id:
            q = q.where(CourseStaff.course_id == course_id)
        if is_active is not None:
            q = q.where(CourseStaff.is_active == is_active)
        return self.session.scalars(
            q.order_by(CourseStaff.assigned_from.desc(), CourseStaff.id.desc())
        ).all()

    def list_schedules(self, assignment_id=None, status=None):
        q = select(Schedule)
        if assignment_id:
            q = q.where(Schedule.course_staff_id == assignment_id)
        if status:
            q = q.where(Schedule.status == status)
        return self.session.scalars(q.order_by(Schedule.starts_at.desc())).all()

    def save(self, row):
        self.session.add(row)
        self.session.commit()
        self.session.refresh(row)
        return row

    def assignment_has_schedules(self, assignment_id: int) -> bool:
        count = self.session.scalar(
            select(func.count())
            .select_from(Schedule)
            .where(Schedule.course_staff_id == assignment_id)
        )
        return bool(count)

    def remove_assignment(self, assignment: CourseStaff) -> None:
        self.session.delete(assignment)
        self.session.commit()
