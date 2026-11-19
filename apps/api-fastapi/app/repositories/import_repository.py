import json
from sqlalchemy import text


class ImportRepository:
    def __init__(self, session):
        self.session = session

    def assignment_active(self, id):
        return bool(
            self.session.execute(
                text("SELECT id FROM course_staff WHERE id=:id AND is_active=TRUE"),
                {"id": id},
            ).first()
        )

    def create_job(self, user, filename, total):
        return self.session.execute(
            text(
                "INSERT INTO schedule_imports (uploaded_by_user_id,original_filename,total_rows) VALUES (:u,:f,:t)"
            ),
            {"u": user, "f": filename, "t": total},
        ).lastrowid

    def add_row(self, job, n, row, errors):
        self.session.execute(
            text(
                "INSERT INTO schedule_import_rows (schedule_import_id,row_number,assignment_id,starts_at,ends_at,location,session_type,is_valid,validation_errors) VALUES (:i,:n,:a,:s,:e,:l,:t,:v,:j)"
            ),
            {
                "i": job,
                "n": n,
                "a": row.get("assignmentId"),
                "s": row.get("startsAt"),
                "e": row.get("endsAt"),
                "l": row.get("location"),
                "t": row.get("sessionType") or "LECTURE",
                "v": not bool(errors),
                "j": json.dumps(errors),
            },
        )

    def summary(self, id, valid, total, status="VALIDATED"):
        self.session.execute(
            text(
                "UPDATE schedule_imports SET status=:s,valid_rows=:v,invalid_rows=:x WHERE id=:i"
            ),
            {"s": status, "v": valid, "x": total - valid, "i": id},
        )

    def job(self, id):
        x = (
            self.session.execute(
                text(
                    "SELECT id,original_filename AS originalFilename,status,total_rows AS totalRows,valid_rows AS validRows,invalid_rows AS invalidRows FROM schedule_imports WHERE id=:i"
                ),
                {"i": id},
            )
            .mappings()
            .first()
        )
        return dict(x) if x else None

    def rows(self, id):
        return [
            dict(x)
            for x in self.session.execute(
                text(
                    "SELECT * FROM schedule_import_rows WHERE schedule_import_id=:i ORDER BY row_number"
                ),
                {"i": id},
            )
            .mappings()
            .all()
        ]

    def update_row(self, row, errors):
        self.session.execute(
            text(
                "UPDATE schedule_import_rows SET is_valid=:v,validation_errors=:e WHERE id=:id"
            ),
            {"v": not bool(errors), "e": json.dumps(errors), "id": row["id"]},
        )

    def commit(self, id):
        for x in self.rows(id):
            self.session.execute(
                text(
                    'INSERT INTO schedules (course_staff_id,starts_at,ends_at,location,session_type,status,source) VALUES (:a,:s,:e,:l,:t,"SCHEDULED","IMPORT")'
                ),
                {
                    "a": x["assignment_id"],
                    "s": x["starts_at"],
                    "e": x["ends_at"],
                    "l": x["location"],
                    "t": x["session_type"],
                },
            )
        self.session.execute(
            text('UPDATE schedule_imports SET status="COMMITTED" WHERE id=:i'),
            {"i": id},
        )
        self.session.commit()
