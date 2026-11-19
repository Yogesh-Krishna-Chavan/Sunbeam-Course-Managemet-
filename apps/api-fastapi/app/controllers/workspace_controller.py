from app.lib.response import success
from app.services.workspace_service import WorkspaceService


class WorkspaceController:
    def __init__(self, service: WorkspaceService):
        self.service = service

    def dashboard(self, claims: dict):
        return success(self.service.dashboard(int(claims["sub"])))

    def assignments(self, claims: dict):
        return success(self.service.assignments(int(claims["sub"])))

    def schedules(self, claims: dict):
        return success(self.service.schedules(int(claims["sub"])))

    def today(self, claims: dict):
        return success(self.service.today(int(claims["sub"])))
