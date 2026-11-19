from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query

from app.api.dependencies import get_course_service
from app.controllers.course_controller import CourseController
from app.controllers.module_controller import ModuleController
from app.core.security import require_admin
from app.schemas.course import CoursePayload, ModulePayload
from app.services.course_service import CourseService

router = APIRouter(prefix="/api/v1", tags=["courses"])


def get_course_controller(
    service: Annotated[CourseService, Depends(get_course_service)],
) -> CourseController:
    return CourseController(service)


def get_module_controller(
    service: Annotated[CourseService, Depends(get_course_service)],
) -> ModuleController:
    return ModuleController(service)


Admin = Annotated[dict, Depends(require_admin)]
CourseControllerDep = Annotated[CourseController, Depends(get_course_controller)]
ModuleControllerDep = Annotated[ModuleController, Depends(get_module_controller)]
PositiveId = Annotated[int, Path(gt=0)]


@router.get("/courses")
def list_courses(
    _admin: Admin,
    controller: CourseControllerDep,
    page: int = Query(1, ge=1),
    pageSize: int = Query(20, ge=1, le=100),
    search: str | None = Query(default=None, max_length=100),
    status: str | None = Query(default=None),
):
    return controller.list(page, pageSize, search.strip() if search else None, status)


@router.post("/courses", status_code=201)
def create_course(
    payload: CoursePayload, _admin: Admin, controller: CourseControllerDep
):
    return controller.create(payload)


@router.get("/courses/{course_id}")
def get_course(course_id: PositiveId, _admin: Admin, controller: CourseControllerDep):
    return controller.get_by_id(course_id)


@router.patch("/courses/{course_id}")
def update_course(
    course_id: PositiveId,
    payload: CoursePayload,
    _admin: Admin,
    controller: CourseControllerDep,
):
    return controller.update(course_id, payload)


@router.delete("/courses/{course_id}", status_code=204)
def delete_course(
    course_id: PositiveId, _admin: Admin, controller: CourseControllerDep
):
    return controller.remove(course_id)


@router.get("/courses/{course_id}/modules")
def list_modules(course_id: PositiveId, _admin: Admin, controller: ModuleControllerDep):
    return controller.list_for_course(course_id)


@router.post("/courses/{course_id}/modules", status_code=201)
def create_module(
    course_id: PositiveId,
    payload: ModulePayload,
    _admin: Admin,
    controller: ModuleControllerDep,
):
    return controller.create(course_id, payload)


@router.get("/modules/{module_id}")
def get_module(module_id: PositiveId, _admin: Admin, controller: ModuleControllerDep):
    return controller.get_by_id(module_id)


@router.patch("/modules/{module_id}")
def update_module(
    module_id: PositiveId,
    payload: ModulePayload,
    _admin: Admin,
    controller: ModuleControllerDep,
):
    return controller.update(module_id, payload)


@router.delete("/modules/{module_id}", status_code=204)
def delete_module(
    module_id: PositiveId, _admin: Admin, controller: ModuleControllerDep
):
    return controller.remove(module_id)
