from typing import Annotated
from fastapi import APIRouter, Depends
from app.api.dependencies import get_workspace_service
from app.controllers.workspace_controller import WorkspaceController
from app.core.security import current_claims
from app.services.workspace_service import WorkspaceService

router = APIRouter(prefix="/api/v1", tags=["staff-workspace"])
Claims = Annotated[dict, Depends(current_claims)]


def get_workspace_controller(
    service: Annotated[WorkspaceService, Depends(get_workspace_service)],
) -> WorkspaceController:
    return WorkspaceController(service)


Controller = Annotated[WorkspaceController, Depends(get_workspace_controller)]


@router.get("/dashboard")
def dashboard(claims: Claims, controller: Controller):
    return controller.dashboard(claims)


@router.get("/me/assignments")
def assignments(claims: Claims, controller: Controller):
    return controller.assignments(claims)


@router.get("/me/schedules")
def schedules(claims: Claims, controller: Controller):
    return controller.schedules(claims)


@router.get("/me/today")
def today(claims: Claims, controller: Controller):
    return controller.today(claims)
