from fastapi import Response

from app.lib.response import success
from app.schemas.course import ModulePayload
from app.services.course_service import CourseService, module_response


class ModuleController:
    def __init__(self, service: CourseService):
        self.service = service

    def list_for_course(self, course_id: int) -> dict:
        return success(self.service.list_modules(course_id))

    def create(self, course_id: int, payload: ModulePayload) -> dict:
        return success(self.service.create_module(course_id, payload))

    def get_by_id(self, module_id: int) -> dict:
        return success(module_response(self.service.get_required_module(module_id)))

    def update(self, module_id: int, payload: ModulePayload) -> dict:
        return success(self.service.update_module(module_id, payload))

    def remove(self, module_id: int) -> Response:
        self.service.remove_module(module_id)
        return Response(status_code=204)
