import bcrypt
from sqlalchemy.exc import IntegrityError
from app.core.config import Settings
from app.core.errors import AppError
from app.models.staff import Staff, User
from app.repositories.staff_repository import StaffRepository
from app.schemas.staff import StaffCreate, StaffListQuery, StaffUpdate


def serialize(staff: Staff) -> dict:
    return {
        "id": str(staff.id),
        "userId": str(staff.user_id),
        "employeeCode": staff.employee_code,
        "firstName": staff.first_name,
        "lastName": staff.last_name,
        "email": staff.user.email,
        "phone": staff.phone,
        "designation": staff.designation,
        "isActive": bool(staff.is_active),
        "createdAt": staff.created_at,
        "updatedAt": staff.updated_at,
    }


class StaffService:
    def __init__(self, repository: StaffRepository, settings: Settings):
        self.repository = repository
        self.settings = settings

    def _get_required(self, staff_id: int) -> Staff:
        staff = self.repository.find_staff(staff_id)
        if staff is None:
            raise AppError(404, "STAFF_NOT_FOUND", "Staff member not found.")
        return staff

    def _save(self, staff: Staff) -> Staff:
        try:
            return self.repository.save(staff)
        except IntegrityError as error:
            self.repository.session.rollback()
            raise AppError(
                409,
                "DUPLICATE_RESOURCE",
                "A record with one of those unique values already exists.",
            ) from error

    def create(self, input: StaffCreate) -> dict:
        role = self.repository.find_staff_role()
        if role is None:
            raise AppError(
                500, "ROLE_CONFIGURATION_ERROR", "STAFF role is not configured."
            )
        password_hash = bcrypt.hashpw(
            input.password.encode(), bcrypt.gensalt(rounds=self.settings.bcrypt_rounds)
        ).decode()
        user = User(
            role_id=role.id,
            email=input.email,
            password_hash=password_hash,
            is_active=True,
        )
        staff = Staff(
            user=user,
            employee_code=input.employeeCode,
            first_name=input.firstName,
            last_name=input.lastName,
            phone=input.phone,
            designation=input.designation,
            is_active=True,
        )
        self._save(staff)
        return serialize(self._get_required(staff.id))

    def list(self, query: StaffListQuery) -> tuple[list[dict], dict]:
        records, total = self.repository.list_staff(
            page=query.page,
            page_size=query.pageSize,
            search=query.search,
            is_active=query.isActive,
        )
        return [serialize(record) for record in records], {
            "page": query.page,
            "pageSize": query.pageSize,
            "total": total,
            "totalPages": (total + query.pageSize - 1) // query.pageSize,
        }

    def get_by_id(self, staff_id: int) -> dict:
        return serialize(self._get_required(staff_id))

    def update(self, staff_id: int, input: StaffUpdate) -> dict:
        staff = self._get_required(staff_id)
        changes = input.model_dump(exclude_unset=True)
        mapping = {
            "employeeCode": "employee_code",
            "firstName": "first_name",
            "lastName": "last_name",
            "phone": "phone",
            "designation": "designation",
        }
        if "email" in changes:
            staff.user.email = changes["email"]
        if "password" in changes:
            staff.user.password_hash = bcrypt.hashpw(
                changes["password"].encode(),
                bcrypt.gensalt(rounds=self.settings.bcrypt_rounds),
            ).decode()
        if "isActive" in changes:
            staff.is_active = changes["isActive"]
            staff.user.is_active = changes["isActive"]
        for input_name, model_name in mapping.items():
            if input_name in changes:
                setattr(staff, model_name, changes[input_name])
        self._save(staff)
        return serialize(self._get_required(staff_id))

    def remove(self, staff_id: int) -> None:
        staff = self._get_required(staff_id)
        if self.repository.has_related_work(staff_id):
            raise AppError(
                409,
                "STAFF_HAS_RELATED_WORK",
                "Staff with assignments or daily logs cannot be deleted.",
            )
        try:
            self.repository.delete_staff_and_user(staff)
        except IntegrityError as error:
            self.repository.session.rollback()
            raise AppError(
                409,
                "STAFF_HAS_RELATED_WORK",
                "Staff with assignments or daily logs cannot be deleted.",
            ) from error
