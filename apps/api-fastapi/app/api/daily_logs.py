from typing import Annotated
from fastapi import APIRouter, Depends, Path
from app.api.dependencies import get_daily_log_service
from app.controllers.daily_log_controller import DailyLogController
from app.core.security import current_claims
from app.schemas.daily_log import DailyLogPayload, ReviewPayload
from app.services.daily_log_service import DailyLogService

router = APIRouter(prefix="/api/v1/daily-logs", tags=["daily-logs"])
Claims = Annotated[dict, Depends(current_claims)]
LogId = Annotated[int, Path(gt=0)]


def get_daily_log_controller(
    service: Annotated[DailyLogService, Depends(get_daily_log_service)],
) -> DailyLogController:
    return DailyLogController(service)


Controller = Annotated[DailyLogController, Depends(get_daily_log_controller)]


@router.get("")
def list_logs(claims: Claims, controller: Controller, status: str | None = None):
    return controller.list(claims, status)


@router.post("", status_code=201)
def create_log(payload: DailyLogPayload, claims: Claims, controller: Controller):
    return controller.create(claims, payload)


@router.get("/{log_id}")
def get_log(log_id: LogId, claims: Claims, controller: Controller):
    return controller.get(claims, log_id)


@router.patch("/{log_id}")
def update_log(
    log_id: LogId, payload: DailyLogPayload, claims: Claims, controller: Controller
):
    return controller.update(claims, log_id, payload)


@router.delete("/{log_id}", status_code=204)
def delete_log(log_id: LogId, claims: Claims, controller: Controller):
    return controller.delete(claims, log_id)


@router.post("/{log_id}/submit")
def submit_log(log_id: LogId, claims: Claims, controller: Controller):
    return controller.submit(claims, log_id)


@router.post("/{log_id}/resubmit")
def resubmit_log(log_id: LogId, claims: Claims, controller: Controller):
    return controller.submit(claims, log_id, True)


@router.post("/{log_id}/approve")
def approve_log(
    log_id: LogId, payload: ReviewPayload, claims: Claims, controller: Controller
):
    return controller.review(claims, log_id, payload, "APPROVED")


@router.post("/{log_id}/reject")
def reject_log(
    log_id: LogId, payload: ReviewPayload, claims: Claims, controller: Controller
):
    return controller.review(claims, log_id, payload, "REJECTED")
