from typing import Annotated
from fastapi import APIRouter, Depends, Path
from app.api.dependencies import get_staff_service
from app.core.security import require_admin
from app.schemas.staff import StaffCreate, StaffListQuery, StaffUpdate
from app.services.staff_service import StaffService

router = APIRouter(prefix="/api/v1/staff", tags=["staff"])
Admin = Annotated[dict, Depends(require_admin)]
Service = Annotated[StaffService, Depends(get_staff_service)]


def success(data, meta=None):
    payload = {"success": True, "data": data}
    if meta is not None:
        payload["meta"] = meta
    return payload


@router.post("", status_code=201)
def create_staff(payload: StaffCreate, _admin: Admin, service: Service):
    return success(service.create(payload))


@router.get("")
def list_staff(query: Annotated[StaffListQuery, Depends()], _admin: Admin, service: Service):
    data, meta = service.list(query)
    return success(data, meta)


@router.get("/{staff_id}")
def get_staff(staff_id: Annotated[int, Path(gt=0)], _admin: Admin, service: Service):
    return success(service.get_by_id(staff_id))


@router.patch("/{staff_id}")
def update_staff(staff_id: Annotated[int, Path(gt=0)], payload: StaffUpdate, _admin: Admin, service: Service):
    return success(service.update(staff_id, payload))
