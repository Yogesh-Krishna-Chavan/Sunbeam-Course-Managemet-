from typing import Annotated
from fastapi import APIRouter, Depends, Path, Query
from app.api.dependencies import get_assignment_service
from app.controllers.assignment_controller import AssignmentController
from app.core.security import require_admin
from app.schemas.assignment import AssignmentPayload, SchedulePayload

router = APIRouter(prefix="/api/v1", tags=["assignments", "schedules"])


def controller(service=Depends(get_assignment_service)):
    return AssignmentController(service)


Admin = Annotated[dict, Depends(require_admin)]
Controller = Annotated[AssignmentController, Depends(controller)]
Id = Annotated[int, Path(gt=0)]


@router.get("/assignments")
def assignments(
    _a: Admin,
    c: Controller,
    staffId: int | None = Query(None, gt=0),
    courseId: int | None = Query(None, gt=0),
    isActive: bool | None = None,
):
    return c.assignments(staff_id=staffId, course_id=courseId, is_active=isActive)


@router.post("/assignments", status_code=201)
def create_assignment(p: AssignmentPayload, _a: Admin, c: Controller):
    return c.create_assignment(p)


@router.get("/assignments/{id}")
def get_assignment(id: Id, _a: Admin, c: Controller):
    return c.get_assignment(id)


@router.patch("/assignments/{id}")
def update_assignment(id: Id, p: AssignmentPayload, _a: Admin, c: Controller):
    return c.update_assignment(id, p)


@router.delete("/assignments/{id}", status_code=204)
def delete_assignment(id: Id, _a: Admin, c: Controller):
    return c.remove_assignment(id)


@router.get("/schedules")
def schedules(
    _a: Admin,
    c: Controller,
    assignmentId: int | None = Query(None, gt=0),
    status: str | None = None,
):
    return c.schedules(assignment_id=assignmentId, status=status)


@router.post("/schedules", status_code=201)
def create_schedule(p: SchedulePayload, _a: Admin, c: Controller):
    return c.create_schedule(p)


@router.get("/schedules/{id}")
def get_schedule(id: Id, _a: Admin, c: Controller):
    return c.get_schedule(id)


@router.patch("/schedules/{id}")
def update_schedule(id: Id, p: SchedulePayload, _a: Admin, c: Controller):
    return c.update_schedule(id, p)


@router.delete("/schedules/{id}", status_code=204)
def cancel_schedule(id: Id, _a: Admin, c: Controller):
    return c.cancel_schedule(id)
