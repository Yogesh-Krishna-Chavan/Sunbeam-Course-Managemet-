from functools import lru_cache
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from .config import get_settings


@lru_cache
def get_session_factory():
    engine = create_engine(
        get_settings().database_url, pool_pre_ping=True, pool_recycle=3600
    )
    return sessionmaker(
        bind=engine, autoflush=False, autocommit=False, expire_on_commit=False
    )


def get_session():
    session: Session = get_session_factory()()
    try:
        yield session
    finally:
        session.close()
