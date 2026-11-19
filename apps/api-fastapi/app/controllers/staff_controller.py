from app.lib.response import success
from app.schemas.staff import StaffCreate, StaffListQuery, StaffUpdate
from app.services.staff_service import StaffService


class StaffController:
    def __init__(self, service: StaffService):
        self.service = service

    def create(self, payload: StaffCreate) -> dict:
        return success(self.service.create(payload))

    def list(self, query: StaffListQuery) -> dict:
        records, meta = self.service.list(query)
        return success(records, meta)

    def get_by_id(self, staff_id: int) -> dict:
        return success(self.service.get_by_id(staff_id))

    def update(self, staff_id: int, payload: StaffUpdate) -> dict:
        return success(self.service.update(staff_id, payload))

    def remove(self, staff_id: int) -> None:
        self.service.remove(staff_id)
