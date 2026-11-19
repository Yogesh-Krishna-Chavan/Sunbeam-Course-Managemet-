from sqlalchemy import func, or_, select, text
from sqlalchemy.orm import Session, joinedload

from app.models.assignment import CourseStaff
from app.models.staff import Role, Staff


class StaffRepository:
    """Database-only operations for staff records."""

    def __init__(self, session: Session):
        self.session = session

    def find_staff(self, staff_id: int) -> Staff | None:
        statement = (
            select(Staff).options(joinedload(Staff.user)).where(Staff.id == staff_id)
        )
        return self.session.scalar(statement)

    def find_staff_role(self) -> Role | None:
        return self.session.scalar(select(Role).where(Role.code == "STAFF"))

    def list_staff(
        self, *, page: int, page_size: int, search: str | None, is_active: bool | None
    ):
        from app.models.staff import User

        filters = []
        if search:
            term = f"%{search}%"
            full_name = Staff.first_name + " " + Staff.last_name
            filters.append(
                or_(
                    Staff.first_name.like(term),
                    Staff.last_name.like(term),
                    full_name.like(term),
                    User.email.like(term),
                )
            )
        if is_active is not None:
            filters.append(Staff.is_active == is_active)

        total = (
            self.session.scalar(
                select(func.count()).select_from(Staff).join(Staff.user).where(*filters)
            )
            or 0
        )
        statement = (
            select(Staff)
            .join(Staff.user)
            .options(joinedload(Staff.user))
            .where(*filters)
            .order_by(Staff.last_name, Staff.first_name, Staff.id)
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        return self.session.scalars(statement).all(), total

    def save(self, record: Staff) -> Staff:
        self.session.add(record)
        self.session.commit()
        self.session.refresh(record)
        return record

    def has_related_work(self, staff_id: int) -> bool:
        has_assignments = bool(
            self.session.scalar(
                select(func.count())
                .select_from(CourseStaff)
                .where(CourseStaff.staff_id == staff_id)
            )
        )
        has_logs = bool(
            self.session.execute(
                text("SELECT COUNT(*) FROM daily_logs WHERE staff_id = :staff_id"),
                {"staff_id": staff_id},
            ).scalar()
        )
        return has_assignments or has_logs

    def delete_staff_and_user(self, staff: Staff) -> None:
        self.session.delete(staff)
        self.session.flush()
        self.session.delete(staff.user)
        self.session.commit()
