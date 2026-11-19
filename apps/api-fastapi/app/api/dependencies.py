from typing import Annotated
from fastapi import Depends
from sqlalchemy.orm import Session
from app.core.config import Settings, get_settings
from app.core.database import get_session
from app.repositories.auth_repository import AuthRepository
from app.repositories.staff_repository import StaffRepository
from app.services.auth_service import AuthService
from app.services.staff_service import StaffService
from app.repositories.course_repository import CourseRepository
from app.services.course_service import CourseService
from app.repositories.assignment_repository import AssignmentRepository
from app.services.assignment_service import AssignmentService
from app.repositories.workspace_repository import WorkspaceRepository
from app.services.workspace_service import WorkspaceService
from app.repositories.daily_log_repository import DailyLogRepository
from app.services.daily_log_service import DailyLogService
from app.repositories.report_repository import ReportRepository
from app.services.report_service import ReportService
from app.repositories.import_repository import ImportRepository
from app.services.import_service import ImportService


def get_staff_service(
    session: Annotated[Session, Depends(get_session)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> StaffService:
    return StaffService(StaffRepository(session), settings)


def get_auth_service(
    session: Annotated[Session, Depends(get_session)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> AuthService:
    return AuthService(AuthRepository(session), settings)


def get_course_service(
    session: Annotated[Session, Depends(get_session)],
) -> CourseService:
    """Equivalent to composing repository + service in Express server.js."""
    return CourseService(CourseRepository(session))


def get_assignment_service(
    session: Annotated[Session, Depends(get_session)],
) -> AssignmentService:
    return AssignmentService(AssignmentRepository(session))


def get_workspace_service(
    session: Annotated[Session, Depends(get_session)],
) -> WorkspaceService:
    return WorkspaceService(WorkspaceRepository(session))


def get_daily_log_service(
    session: Annotated[Session, Depends(get_session)],
) -> DailyLogService:
    return DailyLogService(DailyLogRepository(session))


def get_report_service(
    session: Annotated[Session, Depends(get_session)],
) -> ReportService:
    return ReportService(ReportRepository(session))


def get_import_service(
    session: Annotated[Session, Depends(get_session)],
) -> ImportService:
    return ImportService(ImportRepository(session))
