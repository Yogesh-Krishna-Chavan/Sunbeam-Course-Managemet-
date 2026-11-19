from typing import Annotated
import jwt
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from .config import Settings, get_settings
from .errors import AppError

bearer = HTTPBearer(auto_error=False)


def current_claims(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> dict:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise AppError(401, "AUTHENTICATION_REQUIRED", "A bearer token is required.")
    try:
        claims = jwt.decode(
            credentials.credentials,
            settings.jwt_secret,
            algorithms=["HS256"],
            issuer=settings.jwt_issuer,
            audience=settings.jwt_audience,
        )
    except jwt.PyJWTError as error:
        raise AppError(
            401, "INVALID_TOKEN", "The access token is invalid or expired."
        ) from error
    if not claims.get("sub") or not claims.get("role"):
        raise AppError(401, "INVALID_TOKEN", "Token claims are incomplete.")
    return claims


def require_admin(claims: Annotated[dict, Depends(current_claims)]) -> dict:
    if claims["role"] != "ADMIN":
        raise AppError(
            403, "FORBIDDEN", "You are not authorized to perform this action."
        )
    return claims
