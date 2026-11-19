from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError


class AppError(Exception):
    def __init__(
        self, status: int, code: str, message: str, details: list[dict] | None = None
    ):
        self.status, self.code, self.message, self.details = (
            status,
            code,
            message,
            details,
        )


def error_body(code: str, message: str, details: list[dict] | None = None):
    error = {"code": code, "message": message}
    if details:
        error["details"] = details
    return {"success": False, "error": error}


async def app_error_handler(_request: Request, error: AppError):
    return JSONResponse(
        status_code=error.status,
        content=error_body(error.code, error.message, error.details),
    )


async def validation_error_handler(_request: Request, error: RequestValidationError):
    details = []
    for item in error.errors():
        loc = item["loc"]
        field = str(loc[-1]) if loc else "body"
        details.append({"field": field, "message": item["msg"]})
    return JSONResponse(
        status_code=422,
        content=error_body("VALIDATION_ERROR", "Invalid request.", details),
    )


async def integrity_error_handler(_request: Request, _error: IntegrityError):
    return JSONResponse(
        status_code=409,
        content=error_body(
            "DUPLICATE_RESOURCE",
            "A record with one of those unique values already exists.",
        ),
    )
