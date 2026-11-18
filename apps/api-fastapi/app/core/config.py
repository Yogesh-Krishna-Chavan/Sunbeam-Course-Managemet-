import os
from dataclasses import dataclass
from functools import lru_cache


@dataclass(frozen=True)
class Settings:
    database_url: str
    jwt_secret: str
    jwt_issuer: str
    jwt_audience: str
    bcrypt_rounds: int
    access_token_ttl_seconds: int
    refresh_token_ttl_days: int


@lru_cache
def get_settings() -> Settings:
    required = ("DATABASE_URL", "JWT_SECRET", "JWT_ISSUER", "JWT_AUDIENCE")
    missing = [name for name in required if not os.environ.get(name)]
    if missing:
        raise RuntimeError(f"Missing required environment variable(s): {', '.join(missing)}")
    rounds = int(os.getenv("BCRYPT_ROUNDS", "12"))
    if not 10 <= rounds <= 15:
        raise RuntimeError("BCRYPT_ROUNDS must be an integer between 10 and 15.")
    database_url = os.environ["DATABASE_URL"]
    if database_url.startswith("mysql://"):
        database_url = database_url.replace("mysql://", "mysql+pymysql://", 1)
    return Settings(database_url, os.environ["JWT_SECRET"], os.environ["JWT_ISSUER"], os.environ["JWT_AUDIENCE"], rounds, int(os.getenv("ACCESS_TOKEN_TTL_SECONDS", "900")), int(os.getenv("REFRESH_TOKEN_TTL_DAYS", "7")))
