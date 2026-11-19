from datetime import datetime

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.models.staff import Role, Staff, User


class AuthRepository:
    """Database-only operations for login and the current-user profile."""

    def __init__(self, session: Session):
        self.session = session

    def find_active_user_by_email(self, email: str):
        statement = (
            select(User.id, User.email, User.password_hash, Role.code.label("role"))
            .join(Role)
            .where(User.email == email, User.is_active.is_(True))
        )
        return self.session.execute(statement).mappings().first()

    def update_last_login(self, user_id: int) -> None:
        self.session.execute(
            update(User)
            .where(User.id == user_id)
            .values(last_login_at=datetime.utcnow())
        )
        self.session.commit()

    def find_profile(self, user_id: int):
        statement = (
            select(
                User.id,
                User.email,
                Role.code.label("role"),
                User.is_active.label("isActive"),
                Staff.id.label("staffId"),
                Staff.employee_code.label("employeeCode"),
                Staff.first_name.label("firstName"),
                Staff.last_name.label("lastName"),
            )
            .join(Role)
            .outerjoin(Staff)
            .where(User.id == user_id)
        )
        return self.session.execute(statement).mappings().first()
