from datetime import datetime, timedelta

import bcrypt
import jwt

from app.core.config import Settings
from app.core.errors import AppError
from app.repositories.auth_repository import AuthRepository
from app.schemas.auth import LoginRequest


class AuthService:
    """The FastAPI equivalent of Express auth-service.js."""

    def __init__(self, repository: AuthRepository, settings: Settings):
        self.repository = repository
        self.settings = settings

    def login(self, payload: LoginRequest) -> dict:
        user = self.repository.find_active_user_by_email(payload.email)
        password_is_valid = user and bcrypt.checkpw(
            payload.password.encode(), user["password_hash"].encode()
        )
        if not password_is_valid:
            raise AppError(
                401, "INVALID_CREDENTIALS", "Email or password is incorrect."
            )

        self.repository.update_last_login(user["id"])
        expires_at = datetime.utcnow() + timedelta(
            seconds=self.settings.access_token_ttl_seconds
        )
        access_token = jwt.encode(
            {
                "sub": str(user["id"]),
                "role": user["role"],
                "iss": self.settings.jwt_issuer,
                "aud": self.settings.jwt_audience,
                "exp": expires_at,
            },
            self.settings.jwt_secret,
            algorithm="HS256",
        )
        return {
            "accessToken": access_token,
            "tokenType": "Bearer",
            "expiresIn": self.settings.access_token_ttl_seconds,
        }

    def get_current_user(self, user_id: int) -> dict:
        profile = self.repository.find_profile(user_id)
        if profile is None:
            raise AppError(404, "USER_NOT_FOUND", "User not found.")

        data = dict(profile)
        data["id"] = str(data["id"])
        data["staffId"] = str(data["staffId"]) if data["staffId"] else None
        return data
