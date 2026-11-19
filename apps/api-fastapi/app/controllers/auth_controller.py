from fastapi import Response

from app.lib.response import success
from app.schemas.auth import LoginRequest
from app.services.auth_service import AuthService


class AuthController:
    def __init__(self, service: AuthService):
        self.service = service

    def login(self, payload: LoginRequest) -> dict:
        return success(self.service.login(payload))

    def logout(self) -> Response:
        # Tokens are stateless, matching Express: the client removes its bearer token.
        return Response(status_code=204)

    def me(self, claims: dict) -> dict:
        return success(self.service.get_current_user(int(claims["sub"])))
