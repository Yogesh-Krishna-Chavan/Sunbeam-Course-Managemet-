from fastapi import FastAPI
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError
from app.api.staff import router as staff_router
from app.api.auth import router as auth_router
from app.api.courses import router as course_router
from app.core.errors import AppError, app_error_handler, error_body, integrity_error_handler, validation_error_handler
from fastapi.exceptions import RequestValidationError

app = FastAPI(title="Sunbeam API", version="v1")
app.add_exception_handler(AppError, app_error_handler)
app.add_exception_handler(RequestValidationError, validation_error_handler)
app.add_exception_handler(IntegrityError, integrity_error_handler)

@app.get("/health")
def health():
    return {"success": True, "data": {"status": "ok"}}

@app.get("/ready")
def ready():
    return {"success": True, "data": {"status": "ready"}}

@app.exception_handler(404)
async def not_found(_request, _error):
    return JSONResponse(status_code=404, content=error_body("NOT_FOUND", "Resource not found."))

app.include_router(staff_router)
app.include_router(auth_router)
app.include_router(course_router)
