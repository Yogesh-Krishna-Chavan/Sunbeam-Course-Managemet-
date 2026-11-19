from io import BytesIO
from typing import Annotated
from fastapi import APIRouter, Depends, File, UploadFile
from openpyxl import load_workbook
from app.api.dependencies import get_import_service
from app.controllers.import_controller import ImportController
from app.core.errors import AppError
from app.core.security import require_admin
from app.services.import_service import ImportService

router = APIRouter(prefix="/api/v1/schedule-imports", tags=["schedule-imports"])
Admin = Annotated[dict, Depends(require_admin)]


def get_import_controller(
    service: Annotated[ImportService, Depends(get_import_service)],
) -> ImportController:
    return ImportController(service)


Controller = Annotated[ImportController, Depends(get_import_controller)]


@router.post("", status_code=201)
async def upload(
    file: UploadFile = File(...), admin: Admin = None, controller: Controller = None
):
    if not file.filename.lower().endswith((".xlsx", ".xlsm")):
        raise AppError(422, "VALIDATION_ERROR", "A workbook file is required.")
    ws = load_workbook(BytesIO(await file.read()), data_only=True).active
    headers = [x.value for x in next(ws.iter_rows(max_row=1))]
    rows = [
        dict(zip(headers, [x.value for x in row])) for row in ws.iter_rows(min_row=2)
    ]
    return controller.upload(int(admin["sub"]), file.filename, rows)


@router.get("/{import_id}")
def preview(import_id: int, admin: Admin, controller: Controller):
    return controller.preview(import_id)


@router.post("/{import_id}/validate")
def validate(import_id: int, admin: Admin, controller: Controller):
    return controller.validate(import_id)


@router.post("/{import_id}/commit")
def commit(import_id: int, admin: Admin, controller: Controller):
    return controller.commit(import_id)
