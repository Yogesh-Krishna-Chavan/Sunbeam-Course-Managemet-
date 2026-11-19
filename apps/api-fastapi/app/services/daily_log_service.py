from app.core.errors import AppError


class DailyLogService:
    """Owns the daily-log state machine and staff ownership checks."""

    def __init__(self, repo):
        self.repo = repo

    def staff(self, user):
        x = self.repo.staff_id(user)
        if not x:
            raise AppError(
                403, "STAFF_PROFILE_REQUIRED", "An active staff profile is required."
            )
        return x

    def get(self, id):
        x = self.repo.find(id)
        if not x:
            raise AppError(404, "DAILY_LOG_NOT_FOUND", "Daily log not found.")
        return x

    def own(self, id, c):
        # ADMIN can review every log; STAFF is restricted to its own profile.
        x = self.get(id)
        if c["role"] != "ADMIN" and x["staffId"] != self.staff(int(c["sub"])):
            raise AppError(
                403, "FORBIDDEN", "You are not authorized to perform this action."
            )
        return x

    def list(self, c, status):
        return self.repo.list(
            None if c["role"] == "ADMIN" else self.staff(int(c["sub"])), status
        )

    def create(self, c, p):
        d = p.model_dump()
        if not all(
            (d["scheduleId"], d["workDate"], d["actualHours"], d["workDescription"])
        ):
            raise AppError(422, "VALIDATION_ERROR", "Invalid request.")
        d["staffId"] = self.staff(int(c["sub"]))
        return self.get(self.repo.create(d))

    def update(self, id, c, p):
        x = self.own(id, c)
        if x["status"] not in ("DRAFT", "REJECTED"):
            raise AppError(
                409, "LOG_NOT_EDITABLE", "Only draft or rejected logs can be edited."
            )
        d = p.model_dump(exclude_unset=True)
        if not d:
            raise AppError(422, "VALIDATION_ERROR", "Invalid request.")
        self.repo.update(id, d)
        return self.get(id)

    def delete(self, id, c):
        if self.own(id, c)["status"] not in ("DRAFT", "REJECTED"):
            raise AppError(
                409, "LOG_NOT_EDITABLE", "Only draft or rejected logs can be deleted."
            )
        self.repo.delete(id)

    def submit(self, id, c, resubmit):
        # Submit and resubmit use different allowed source states.
        if self.own(id, c)["status"] != ("REJECTED" if resubmit else "DRAFT"):
            raise AppError(
                409,
                "INVALID_LOG_STATUS",
                "Daily log cannot be submitted in its current status.",
            )
        self.repo.submit(id)
        return self.get(id)

    def review(self, id, c, decision, remark):
        # The repository updates the log and records its audit decision together.
        if c["role"] != "ADMIN":
            raise AppError(
                403, "FORBIDDEN", "You are not authorized to perform this action."
            )
        if self.get(id)["status"] != "SUBMITTED":
            raise AppError(
                409, "INVALID_LOG_STATUS", "Only submitted logs can be reviewed."
            )
        remark = remark.strip() if remark else None
        if decision == "REJECTED" and not remark:
            raise AppError(422, "VALIDATION_ERROR", "Invalid request.")
        self.repo.review(id, int(c["sub"]), decision, remark)
        return self.get(id)
