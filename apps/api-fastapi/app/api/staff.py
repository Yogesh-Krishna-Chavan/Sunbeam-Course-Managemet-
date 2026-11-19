from typing import Annotated

from fastapi import APIRouter, Depends, Path, Response

from app.api.dependencies import get_staff_service
from app.controllers.staff_controller import StaffController
from app.core.security import require_admin
from app.schemas.staff import StaffCreate, StaffListQuery, StaffUpdate
from app.services.staff_service import StaffService

router = APIRouter(prefix="/api/v1/staff", tags=["staff"])


def get_staff_controller(
    service: Annotated[StaffService, Depends(get_staff_service)],
) -> StaffController:
    return StaffController(service)


Admin = Annotated[dict, Depends(require_admin)]
Controller = Annotated[StaffController, Depends(get_staff_controller)]


@router.post("", status_code=201)
def create_staff(payload: StaffCreate, _admin: Admin, controller: Controller):
    return controller.create(payload)


@router.get("")
def list_staff(
    query: Annotated[StaffListQuery, Depends()], _admin: Admin, controller: Controller
):
    return controller.list(query)


@router.get("/{staff_id}")
def get_staff(
    staff_id: Annotated[int, Path(gt=0)], _admin: Admin, controller: Controller
):
    return controller.get_by_id(staff_id)


@router.patch("/{staff_id}")
def update_staff(
    staff_id: Annotated[int, Path(gt=0)],
    payload: StaffUpdate,
    _admin: Admin,
    controller: Controller,
):
    return controller.update(staff_id, payload)


@router.delete("/{staff_id}", status_code=204)
def delete_staff(
    staff_id: Annotated[int, Path(gt=0)], _admin: Admin, controller: Controller
):
    controller.remove(staff_id)
    return Response(status_code=204)
