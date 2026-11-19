from app.core.errors import AppError


class ImportService:
    """Coordinates parsed workbook rows, validation results, and final commit."""

    def __init__(self, repo):
        self.repo = repo

    def validate(self, row):
        # Keep row checks in one place so upload and revalidate behave identically.
        e = []
        if not row.get("assignmentId"):
            e += ["assignmentId is required"]
        if (
            not row.get("startsAt")
            or not row.get("endsAt")
            or row["endsAt"] <= row["startsAt"]
        ):
            e += ["Invalid date range"]
        if not e and not self.repo.assignment_active(row["assignmentId"]):
            e += ["Active assignment not found"]
        return e

    def create(self, user, filename, rows):
        id = self.repo.create_job(user, filename, len(rows))
        valid = 0
        for n, row in enumerate(rows, 2):
            e = self.validate(row)
            valid += not bool(e)
            self.repo.add_row(id, n, row, e)
        self.repo.summary(id, valid, len(rows))
        self.repo.session.commit()
        return {
            "id": str(id),
            "totalRows": len(rows),
            "validRows": valid,
            "invalidRows": len(rows) - valid,
        }

    def preview(self, id):
        job = self.repo.job(id)
        if not job:
            raise AppError(404, "IMPORT_NOT_FOUND", "Schedule import not found.")
        return job | {"rows": self.repo.rows(id)}

    def revalidate(self, id):
        rows = self.repo.rows(id)
        if not rows:
            raise AppError(404, "IMPORT_NOT_FOUND", "Schedule import not found.")
        valid = 0
        for r in rows:
            e = self.validate(
                {
                    "assignmentId": r["assignment_id"],
                    "startsAt": r["starts_at"],
                    "endsAt": r["ends_at"],
                }
            )
            valid += not bool(e)
            self.repo.update_row(r, e)
        self.repo.summary(id, valid, len(rows))
        self.repo.session.commit()
        return {
            "id": str(id),
            "totalRows": len(rows),
            "validRows": valid,
            "invalidRows": len(rows) - valid,
        }

    def commit(self, id):
        # Never create a partial import: every persisted row must be valid first.
        rows = self.repo.rows(id)
        if not rows:
            raise AppError(404, "IMPORT_NOT_FOUND", "Schedule import not found.")
        if any(not r["is_valid"] for r in rows):
            raise AppError(
                409, "IMPORT_NOT_VALID", "All import rows must be valid before commit."
            )
        try:
            self.repo.commit(id)
        except Exception:
            self.repo.session.rollback()
            raise
        return {"id": str(id), "committedRows": len(rows)}
