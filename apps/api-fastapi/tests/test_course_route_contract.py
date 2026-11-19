"""Route-level checks for the Express-equivalent course/module API surface."""

from datetime import datetime, timezone

import jwt
from fastapi.testclient import TestClient

from app.api.dependencies import get_course_service
from app.core.config import get_settings
from app.core.errors import AppError
from app.main import app


class FakeCourseService:
    def list_courses(self, page, page_size, search, status):
        return [], {"page": page, "pageSize": page_size, "total": 0, "totalPages": 0}

    def create_course(self, payload):
        return {"id": "1", "code": payload.code, "name": payload.name}

    def get_required_course(self, course_id):
        raise AppError(404, "COURSE_NOT_FOUND", "Course not found.")


def admin_token() -> str:
    settings = get_settings()
    return jwt.encode(
        {
            "sub": "1",
            "role": "ADMIN",
            "iss": settings.jwt_issuer,
            "aud": settings.jwt_audience,
            "exp": datetime.now(timezone.utc).timestamp() + 3600,
        },
        settings.jwt_secret,
        algorithm="HS256",
    )


def test_course_routes_have_the_express_contract_and_require_an_admin():
    app.dependency_overrides[get_course_service] = FakeCourseService
    client = TestClient(app)
    headers = {"Authorization": f"Bearer {admin_token()}"}

    assert client.get("/api/v1/courses").status_code == 401
    listed = client.get("/api/v1/courses?page=2&pageSize=10", headers=headers)
    assert listed.status_code == 200
    assert listed.json()["meta"] == {"page": 2, "pageSize": 10, "total": 0, "totalPages": 0}

    created = client.post(
        "/api/v1/courses",
        headers=headers,
        json={"code": "CMS-101", "name": "Course", "startDate": "2026-01-01", "endDate": "2026-01-10"},
    )
    assert created.status_code == 201
    assert created.json()["data"]["code"] == "CMS-101"

    missing = client.get("/api/v1/courses/9", headers=headers)
    assert missing.status_code == 404
    assert missing.json()["error"]["code"] == "COURSE_NOT_FOUND"

    app.dependency_overrides.pop(get_course_service, None)
