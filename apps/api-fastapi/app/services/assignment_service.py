from app.core.errors import AppError
from app.models.assignment import CourseStaff, Schedule
from app.repositories.assignment_repository import AssignmentRepository


def assignment_response(x):
    return {
        "id": str(x.id),
        "staffId": str(x.staff_id),
        "courseId": str(x.course_id),
        "moduleId": str(x.module_id) if x.module_id else None,
        "assignedFrom": x.assigned_from,
        "assignedTo": x.assigned_to,
        "assignmentRole": x.assignment_role,
        "isActive": bool(x.is_active),
        "createdAt": x.created_at,
        "updatedAt": x.updated_at,
    }


def schedule_response(x):
    return {
        "id": str(x.id),
        "assignmentId": str(x.course_staff_id),
        "startsAt": x.starts_at,
        "endsAt": x.ends_at,
        "location": x.location,
        "sessionType": x.session_type,
        "status": x.status,
        "source": x.source,
        "createdAt": x.created_at,
        "updatedAt": x.updated_at,
    }


class AssignmentService:
    def __init__(self, repo):
        self.repo = repo

    def required_assignment(self, id):
        x = self.repo.assignment(id)
        if not x:
            raise AppError(404, "ASSIGNMENT_NOT_FOUND", "Assignment not found.")
        return x

    def required_schedule(self, id):
        x = self.repo.schedule(id)
        if not x:
            raise AppError(404, "SCHEDULE_NOT_FOUND", "Schedule not found.")
        return x

    def assignments(self, **q):
        return [assignment_response(x) for x in self.repo.list_assignments(**q)]

    def create_assignment(self, p):
        if not all((p.staffId, p.courseId, p.assignedFrom)):
            raise AppError(422, "VALIDATION_ERROR", "Invalid request.")
        return assignment_response(
            self.repo.save(
                CourseStaff(
                    staff_id=p.staffId,
                    course_id=p.courseId,
                    module_id=p.moduleId,
                    assigned_from=p.assignedFrom,
                    assigned_to=p.assignedTo,
                    assignment_role=p.assignmentRole or "INSTRUCTOR",
                    is_active=True,
                )
            )
        )

    def update_assignment(self, id, p):
        x = self.required_assignment(id)
        for k, v in p.model_dump(exclude_unset=True).items():
            setattr(
                x,
                {
                    "assignedTo": "assigned_to",
                    "assignmentRole": "assignment_role",
                    "isActive": "is_active",
                }.get(k, k),
                v,
            )
        return assignment_response(self.repo.save(x))

    def remove_assignment(self, id):
        x = self.required_assignment(id)
        if self.repo.assignment_has_schedules(id):
            raise AppError(
                409,
                "ASSIGNMENT_HAS_SCHEDULES",
                "Assignments with schedules cannot be deleted.",
            )
        self.repo.remove_assignment(x)

    def schedules(self, **q):
        return [schedule_response(x) for x in self.repo.list_schedules(**q)]

    def create_schedule(self, p):
        if not all((p.assignmentId, p.startsAt, p.endsAt)):
            raise AppError(422, "VALIDATION_ERROR", "Invalid request.")
        self.required_assignment(p.assignmentId)
        return schedule_response(
            self.repo.save(
                Schedule(
                    course_staff_id=p.assignmentId,
                    starts_at=p.startsAt,
                    ends_at=p.endsAt,
                    location=p.location,
                    session_type=p.sessionType or "LECTURE",
                    status=p.status or "SCHEDULED",
                    source="MANUAL",
                )
            )
        )

    def update_schedule(self, id, p):
        x = self.required_schedule(id)
        for k, v in p.model_dump(exclude_unset=True).items():
            setattr(
                x,
                {
                    "assignmentId": "course_staff_id",
                    "startsAt": "starts_at",
                    "endsAt": "ends_at",
                    "sessionType": "session_type",
                }.get(k, k),
                v,
            )
        return schedule_response(self.repo.save(x))

    def cancel_schedule(self, id):
        x = self.required_schedule(id)
        x.status = "CANCELLED"
        self.repo.save(x)
