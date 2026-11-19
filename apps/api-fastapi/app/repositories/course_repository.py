from sqlalchemy import func, select
from sqlalchemy.orm import Session
from app.models.assignment import CourseStaff
from app.models.course import Course, Module


class CourseRepository:
    """Only database reads and writes for courses/modules live here."""

    def __init__(self, session: Session):
        self.session = session

    def find_course(self, course_id: int) -> Course | None:
        return self.session.get(Course, course_id)

    def find_module(self, module_id: int) -> Module | None:
        return self.session.get(Module, module_id)

    def list_courses(
        self, *, page: int, page_size: int, search: str | None, status: str | None
    ):
        filters = []
        if search:
            term = f"%{search}%"
            filters.append((Course.code.like(term)) | (Course.name.like(term)))
        if status:
            filters.append(Course.status == status)
        total = (
            self.session.scalar(
                select(func.count()).select_from(Course).where(*filters)
            )
            or 0
        )
        statement = select(Course).where(*filters).order_by(Course.start_date.desc())
        rows = self.session.scalars(
            statement.offset((page - 1) * page_size).limit(page_size)
        ).all()
        return rows, total

    def list_modules(self, course_id: int):
        return self.session.scalars(
            select(Module)
            .where(Module.course_id == course_id)
            .order_by(Module.sequence_no, Module.id)
        ).all()

    def save(self, record):
        self.session.add(record)
        self.session.commit()
        self.session.refresh(record)
        return record

    def course_has_related_records(self, course_id: int) -> bool:
        module_count = self.session.scalar(
            select(func.count()).select_from(Module).where(Module.course_id == course_id)
        )
        assignment_count = self.session.scalar(
            select(func.count())
            .select_from(CourseStaff)
            .where(CourseStaff.course_id == course_id)
        )
        return bool(module_count or assignment_count)

    def module_has_assignments(self, module_id: int) -> bool:
        count = self.session.scalar(
            select(func.count())
            .select_from(CourseStaff)
            .where(CourseStaff.module_id == module_id)
        )
        return bool(count)

    def remove(self, record) -> None:
        self.session.delete(record)
        self.session.commit()
