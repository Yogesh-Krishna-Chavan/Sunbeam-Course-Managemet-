from typing import Annotated
from fastapi import Depends
from sqlalchemy.orm import Session
from app.core.config import Settings, get_settings
from app.core.database import get_session
from app.services.staff_service import StaffService


def get_staff_service(
    session: Annotated[Session, Depends(get_session)],
    settings: Annotated[Settings, Depends(get_settings)]
) -> StaffService:
    return StaffService(session, settings)
