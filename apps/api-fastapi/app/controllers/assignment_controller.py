from fastapi import Response
from app.lib.response import success
from app.services.assignment_service import assignment_response, schedule_response


class AssignmentController:
    def __init__(self, service):
        self.service = service

    def assignments(self, **q):
        return success(self.service.assignments(**q))

    def create_assignment(self, p):
        return success(self.service.create_assignment(p))

    def get_assignment(self, id):
        return success(assignment_response(self.service.required_assignment(id)))

    def update_assignment(self, id, p):
        return success(self.service.update_assignment(id, p))

    def remove_assignment(self, id):
        self.service.remove_assignment(id)
        return Response(status_code=204)

    def schedules(self, **q):
        return success(self.service.schedules(**q))

    def create_schedule(self, p):
        return success(self.service.create_schedule(p))

    def get_schedule(self, id):
        return success(schedule_response(self.service.required_schedule(id)))

    def update_schedule(self, id, p):
        return success(self.service.update_schedule(id, p))

    def cancel_schedule(self, id):
        self.service.cancel_schedule(id)
        return Response(status_code=204)
