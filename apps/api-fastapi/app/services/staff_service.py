import bcrypt
from sqlalchemy import String, func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload
from app.core.config import Settings
from app.core.errors import AppError
from app.models.staff import Role, Staff, User
from app.schemas.staff import StaffCreate, StaffListQuery, StaffUpdate


def serialize(staff: Staff) -> dict:
    return {
        "id": str(staff.id), "userId": str(staff.user_id), "employeeCode": staff.employee_code,
        "firstName": staff.first_name, "lastName": staff.last_name, "email": staff.user.email,
        "phone": staff.phone, "designation": staff.designation, "isActive": bool(staff.is_active),
        "createdAt": staff.created_at, "updatedAt": staff.updated_at
    }


class StaffService:
    def __init__(self, session: Session, settings: Settings):
        self.session, self.settings = session, settings

    def _get_required(self, staff_id: int) -> Staff:
        staff = self.session.scalar(select(Staff).options(joinedload(Staff.user)).where(Staff.id == staff_id))
        if staff is None:
            raise AppError(404, "STAFF_NOT_FOUND", "Staff member not found.")
        return staff

    def _commit(self):
        try:
            self.session.commit()
        except IntegrityError as error:
            self.session.rollback()
            raise AppError(409, "DUPLICATE_RESOURCE", "A record with one of those unique values already exists.") from error

    def create(self, input: StaffCreate) -> dict:
        role = self.session.scalar(select(Role).where(Role.code == "STAFF"))
        if role is None:
            raise AppError(500, "ROLE_CONFIGURATION_ERROR", "STAFF role is not configured.")
        password_hash = bcrypt.hashpw(input.password.encode(), bcrypt.gensalt(rounds=self.settings.bcrypt_rounds)).decode()
        user = User(role_id=role.id, email=input.email, password_hash=password_hash, is_active=True)
        staff = Staff(user=user, employee_code=input.employeeCode, first_name=input.firstName, last_name=input.lastName,
                      phone=input.phone, designation=input.designation, is_active=True)
        self.session.add(staff)
        self._commit()
        self.session.refresh(staff)
        return serialize(self._get_required(staff.id))

    def list(self, query: StaffListQuery) -> tuple[list[dict], dict]:
        filters = []
        if query.search:
            term = f"%{query.search}%"
            filters.append(or_(Staff.first_name.like(term), Staff.last_name.like(term),
                               (Staff.first_name + " " + Staff.last_name).like(term), User.email.like(term)))
        if query.isActive is not None:
            filters.append(Staff.is_active == query.isActive)
        statement = select(Staff).join(Staff.user).options(joinedload(Staff.user)).where(*filters).order_by(Staff.last_name, Staff.first_name, Staff.id)
        total = self.session.scalar(select(func.count()).select_from(Staff).join(Staff.user).where(*filters)) or 0
        records = self.session.scalars(statement.offset((query.page - 1) * query.pageSize).limit(query.pageSize)).all()
        return [serialize(record) for record in records], {"page": query.page, "pageSize": query.pageSize, "total": total, "totalPages": (total + query.pageSize - 1) // query.pageSize}

    def get_by_id(self, staff_id: int) -> dict:
        return serialize(self._get_required(staff_id))

    def update(self, staff_id: int, input: StaffUpdate) -> dict:
        staff = self._get_required(staff_id)
        changes = input.model_dump(exclude_unset=True)
        mapping = {"employeeCode": "employee_code", "firstName": "first_name", "lastName": "last_name", "phone": "phone", "designation": "designation"}
        if "email" in changes:
            staff.user.email = changes["email"]
        if "password" in changes:
            staff.user.password_hash = bcrypt.hashpw(changes["password"].encode(), bcrypt.gensalt(rounds=self.settings.bcrypt_rounds)).decode()
        if "isActive" in changes:
            staff.is_active = changes["isActive"]
            staff.user.is_active = changes["isActive"]
        for input_name, model_name in mapping.items():
            if input_name in changes:
                setattr(staff, model_name, changes[input_name])
        self._commit()
        self.session.refresh(staff)
        return serialize(self._get_required(staff_id))
