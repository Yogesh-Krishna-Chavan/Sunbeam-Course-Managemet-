from fastapi import Response

from app.lib.response import success
from app.schemas.course import CoursePayload
from app.services.course_service import CourseService, course_response


class CourseController:
    def __init__(self, service: CourseService):
        self.service = service

    def list(
        self, page: int, page_size: int, search: str | None, status: str | None
    ) -> dict:
        courses, meta = self.service.list_courses(page, page_size, search, status)
        return success(courses, meta)

    def create(self, payload: CoursePayload) -> dict:
        return success(self.service.create_course(payload))

    def get_by_id(self, course_id: int) -> dict:
        return success(course_response(self.service.get_required_course(course_id)))

    def update(self, course_id: int, payload: CoursePayload) -> dict:
        return success(self.service.update_course(course_id, payload))

    def remove(self, course_id: int) -> Response:
        self.service.remove_course(course_id)
        return Response(status_code=204)
