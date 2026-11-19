from typing import Annotated
from fastapi import APIRouter, Depends
from app.api.dependencies import get_report_service
from app.controllers.report_controller import ReportController
from app.core.security import require_admin
from app.services.report_service import ReportService

router = APIRouter(prefix="/api/v1/reports", tags=["reports"])


def get_report_controller(
    service: Annotated[ReportService, Depends(get_report_service)],
) -> ReportController:
    return ReportController(service)


Admin = Annotated[dict, Depends(require_admin)]
Controller = Annotated[ReportController, Depends(get_report_controller)]


@router.get("/workload")
def workload(_admin: Admin, controller: Controller):
    return controller.workload()


@router.get("/course-tracking")
def course_tracking(_admin: Admin, controller: Controller):
    return controller.course_tracking()


@router.get("/pending-logs")
def pending_logs(_admin: Admin, controller: Controller):
    return controller.pending_logs()


@router.get("/completion")
def completion(_admin: Admin, controller: Controller):
    return controller.completion()
