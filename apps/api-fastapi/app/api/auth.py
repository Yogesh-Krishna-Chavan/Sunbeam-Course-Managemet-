from typing import Annotated

from fastapi import APIRouter, Depends

from app.api.dependencies import get_auth_service
from app.controllers.auth_controller import AuthController
from app.core.security import current_claims
from app.schemas.auth import LoginRequest
from app.services.auth_service import AuthService

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


def get_auth_controller(
    service: Annotated[AuthService, Depends(get_auth_service)],
) -> AuthController:
    return AuthController(service)


Controller = Annotated[AuthController, Depends(get_auth_controller)]
Claims = Annotated[dict, Depends(current_claims)]


@router.post("/login")
def login(payload: LoginRequest, controller: Controller):
    return controller.login(payload)


@router.post("/logout", status_code=204)
def logout(_claims: Claims, controller: Controller):
    return controller.logout()


@router.get("/me")
def me(claims: Claims, controller: Controller):
    return controller.me(claims)
