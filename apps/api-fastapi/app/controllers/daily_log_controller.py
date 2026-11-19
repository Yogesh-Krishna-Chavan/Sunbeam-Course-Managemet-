from fastapi import Response
from app.lib.response import success


class DailyLogController:
    """Turns daily-log service results into the common HTTP response envelope."""

    def __init__(self, service):
        self.service = service

    def list(self, claims, status):
        return success(self.service.list(claims, status))

    def create(self, claims, payload):
        return success(self.service.create(claims, payload))

    def get(self, claims, log_id):
        return success(
            self.service.get(log_id)
            if claims["role"] == "ADMIN"
            else self.service.own(log_id, claims)
        )

    def update(self, claims, log_id, payload):
        return success(self.service.update(log_id, claims, payload))

    def delete(self, claims, log_id):
        self.service.delete(log_id, claims)
        return Response(status_code=204)

    def submit(self, claims, log_id, resubmit=False):
        return success(self.service.submit(log_id, claims, resubmit))

    def review(self, claims, log_id, payload, decision):
        return success(self.service.review(log_id, claims, decision, payload.remark))
