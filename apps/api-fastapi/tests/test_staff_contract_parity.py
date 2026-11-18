from datetime import datetime, timezone
import jwt
from fastapi.testclient import TestClient
from app.api.dependencies import get_staff_service
from app.core.config import get_settings
from app.core.errors import AppError
from app.main import app


class FakeStaffService:
    def __init__(self):
        self.created = None
        self.updated = None
        self.staff = {
            "id": "7", "userId": "5", "employeeCode": "SUN-001", "firstName": "Ada", "lastName": "Lovelace",
            "email": "ada@example.test", "phone": None, "designation": "Instructor", "isActive": True,
            "createdAt": "2026-01-01T00:00:00Z", "updatedAt": "2026-01-01T00:00:00Z"
        }

    def create(self, payload):
        self.created = payload
        return self.staff

    def list(self, query):
        return [self.staff], {"page": query.page, "pageSize": query.pageSize, "total": 1, "totalPages": 1}

    def get_by_id(self, staff_id):
        if staff_id == 99:
            raise AppError(404, "STAFF_NOT_FOUND", "Staff member not found.")
        return self.staff

    def update(self, _staff_id, payload):
        self.updated = payload
        return {**self.staff, **payload.model_dump(exclude_unset=True)}


fake = FakeStaffService()


def settings_override():
    return get_settings()


app.dependency_overrides[get_staff_service] = lambda: fake
client = TestClient(app)


def token(role="ADMIN"):
    settings = get_settings()
    return jwt.encode({"sub": "1", "role": role, "iss": settings.jwt_issuer, "aud": settings.jwt_audience,
                       "exp": datetime.now(timezone.utc).timestamp() + 3600}, settings.jwt_secret, algorithm="HS256")


def headers(role="ADMIN"):
    return {"Authorization": f"Bearer {token(role)}"}


def create_payload():
    return {"email": "Ada.Lovelace@example.test", "password": "correct-horse-battery-staple", "employeeCode": "SUN-001", "firstName": "Ada", "lastName": "Lovelace", "designation": "Instructor"}


def test_contract_requires_jwt_and_admin_role():
    unauthenticated = client.get("/api/v1/staff")
    assert unauthenticated.status_code == 401
    assert unauthenticated.json()["error"]["code"] == "AUTHENTICATION_REQUIRED"
    forbidden = client.get("/api/v1/staff", headers=headers("STAFF"))
    assert forbidden.status_code == 403
    assert forbidden.json()["error"]["code"] == "FORBIDDEN"


def test_health_and_ready_contract_endpoints():
    assert client.get("/health").json() == {"success": True, "data": {"status": "ok"}}
    assert client.get("/ready").json() == {"success": True, "data": {"status": "ready"}}


def test_create_matches_express_contract_shape_and_normalization():
    response = client.post("/api/v1/staff", headers=headers(), json=create_payload())
    assert response.status_code == 201
    assert response.json()["success"] is True
    assert response.json()["data"]["email"] == "ada@example.test"
    assert fake.created.email == "ada.lovelace@example.test"


def test_validation_uses_same_422_envelope_as_express():
    payload = create_payload() | {"password": "short", "role": "ADMIN"}
    response = client.post("/api/v1/staff", headers=headers(), json=payload)
    body = response.json()
    assert response.status_code == 422
    assert body["success"] is False
    assert body["error"]["code"] == "VALIDATION_ERROR"
    assert {item["field"] for item in body["error"]["details"]} >= {"password", "role"}


def test_list_get_update_and_not_found_match_contract_statuses():
    listed = client.get("/api/v1/staff?page=1&pageSize=20&search=Ada&isActive=true", headers=headers())
    assert listed.status_code == 200
    assert listed.json()["meta"] == {"page": 1, "pageSize": 20, "total": 1, "totalPages": 1}
    assert client.get("/api/v1/staff/7", headers=headers()).status_code == 200
    activated = client.patch("/api/v1/staff/7", headers=headers(), json={"isActive": False})
    assert activated.status_code == 200
    assert fake.updated.isActive is False
    missing = client.get("/api/v1/staff/99", headers=headers())
    assert missing.status_code == 404
    assert missing.json()["error"]["code"] == "STAFF_NOT_FOUND"
