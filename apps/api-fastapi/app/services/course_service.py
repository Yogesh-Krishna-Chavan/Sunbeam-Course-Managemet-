from app.core.errors import AppError
from app.models.course import Course, Module
from app.repositories.course_repository import CourseRepository
from app.schemas.course import CoursePayload, ModulePayload


def course_response(course: Course) -> dict:
    return {
        "id": str(course.id),
        "code": course.code,
        "name": course.name,
        "description": course.description,
        "startDate": course.start_date,
        "endDate": course.end_date,
        "status": course.status,
        "createdAt": course.created_at,
        "updatedAt": course.updated_at,
    }


def module_response(module: Module) -> dict:
    return {
        "id": str(module.id),
        "courseId": str(module.course_id),
        "code": module.code,
        "name": module.name,
        "description": module.description,
        "plannedHours": float(module.planned_hours),
        "sequenceNo": module.sequence_no,
        "status": module.status,
        "createdAt": module.created_at,
        "updatedAt": module.updated_at,
    }


class CourseService:
    def __init__(self, repository: CourseRepository):
        self.repository = repository

    def get_required_course(self, course_id: int) -> Course:
        course = self.repository.find_course(course_id)
        if not course:
            raise AppError(404, "COURSE_NOT_FOUND", "Course not found.")
        return course

    def get_required_module(self, module_id: int) -> Module:
        module = self.repository.find_module(module_id)
        if not module:
            raise AppError(404, "MODULE_NOT_FOUND", "Module not found.")
        return module

    def list_courses(
        self, page: int, page_size: int, search: str | None, status: str | None
    ):
        courses, total = self.repository.list_courses(
            page=page, page_size=page_size, search=search, status=status
        )
        return [course_response(course) for course in courses], {
            "page": page,
            "pageSize": page_size,
            "total": total,
            "totalPages": (total + page_size - 1) // page_size,
        }

    def create_course(self, payload: CoursePayload) -> dict:
        if not all([payload.code, payload.name, payload.startDate, payload.endDate]):
            raise AppError(422, "VALIDATION_ERROR", "Invalid request.")
        course = Course(
            code=payload.code.strip(),
            name=payload.name.strip(),
            description=payload.description,
            start_date=payload.startDate,
            end_date=payload.endDate,
            status=payload.status or "PLANNED",
        )
        return course_response(self.repository.save(course))

    def update_course(self, course_id: int, payload: CoursePayload) -> dict:
        course = self.get_required_course(course_id)
        changes = payload.model_dump(exclude_unset=True)
        if not changes:
            raise AppError(422, "VALIDATION_ERROR", "Invalid request.")
        columns = {"startDate": "start_date", "endDate": "end_date"}
        for field, value in changes.items():
            setattr(
                course,
                columns.get(field, field),
                value.strip()
                if field in {"code", "name"} and isinstance(value, str)
                else value,
            )
        return course_response(self.repository.save(course))

    def remove_course(self, course_id: int):
        course = self.get_required_course(course_id)
        if self.repository.course_has_related_records(course_id):
            raise AppError(
                409,
                "COURSE_HAS_RELATED_RECORDS",
                "Courses with modules or staff assignments cannot be deleted.",
            )
        self.repository.remove(course)

    def list_modules(self, course_id: int):
        self.get_required_course(course_id)
        return [
            module_response(module)
            for module in self.repository.list_modules(course_id)
        ]

    def create_module(self, course_id: int, payload: ModulePayload) -> dict:
        self.get_required_course(course_id)
        if any(
            value is None
            for value in (
                payload.code,
                payload.name,
                payload.plannedHours,
                payload.sequenceNo,
            )
        ):
            raise AppError(422, "VALIDATION_ERROR", "Invalid request.")
        module = Module(
            course_id=course_id,
            code=payload.code.strip(),
            name=payload.name.strip(),
            description=payload.description,
            planned_hours=payload.plannedHours,
            sequence_no=payload.sequenceNo,
            status=payload.status or "PLANNED",
        )
        return module_response(self.repository.save(module))

    def update_module(self, module_id: int, payload: ModulePayload) -> dict:
        module = self.get_required_module(module_id)
        changes = payload.model_dump(exclude_unset=True)
        if not changes:
            raise AppError(422, "VALIDATION_ERROR", "Invalid request.")
        columns = {"plannedHours": "planned_hours", "sequenceNo": "sequence_no"}
        for field, value in changes.items():
            setattr(
                module,
                columns.get(field, field),
                value.strip()
                if field in {"code", "name"} and isinstance(value, str)
                else value,
            )
        return module_response(self.repository.save(module))

    def remove_module(self, module_id: int):
        module = self.get_required_module(module_id)
        if self.repository.module_has_assignments(module_id):
            raise AppError(
                409,
                "MODULE_HAS_ASSIGNMENTS",
                "Modules with staff assignments cannot be deleted.",
            )
        self.repository.remove(module)
