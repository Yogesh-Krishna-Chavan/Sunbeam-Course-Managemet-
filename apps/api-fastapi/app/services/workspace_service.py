from app.core.errors import AppError
from app.repositories.workspace_repository import WorkspaceRepository


class WorkspaceService:
    def __init__(self, repository: WorkspaceRepository):
        self.repository = repository

    def _staff_id(self, user_id: int) -> int:
        staff_id = self.repository.find_staff_id(user_id)
        if not staff_id:
            raise AppError(
                403, "STAFF_PROFILE_REQUIRED", "An active staff profile is required."
            )
        return staff_id

    def dashboard(self, user_id: int) -> dict:
        return self.repository.dashboard_counts(self._staff_id(user_id))

    def assignments(self, user_id: int) -> list[dict]:
        return self.repository.assignments(self._staff_id(user_id))

    def schedules(self, user_id: int) -> list[dict]:
        return self.repository.schedules(self._staff_id(user_id))

    def today(self, user_id: int) -> list[dict]:
        return self.repository.schedules(self._staff_id(user_id), today_only=True)
