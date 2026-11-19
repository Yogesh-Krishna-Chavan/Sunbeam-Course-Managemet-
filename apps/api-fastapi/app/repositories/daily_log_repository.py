from sqlalchemy import text


class DailyLogRepository:
    def __init__(self, session):
        self.session = session

    def staff_id(self, user_id):
        row = (
            self.session.execute(
                text("SELECT id FROM staff WHERE user_id=:id AND is_active=TRUE"),
                {"id": user_id},
            )
            .mappings()
            .first()
        )
        return row["id"] if row else None

    def find(self, id):
        row = (
            self.session.execute(
                text(
                    "SELECT id,schedule_id AS `scheduleId`,staff_id AS `staffId`,work_date AS `workDate`,actual_hours AS `actualHours`,work_description AS `workDescription`,status,submitted_at AS `submittedAt`,approved_at AS `approvedAt`,version,created_at AS `createdAt`,updated_at AS `updatedAt` FROM daily_logs WHERE id=:id"
                ),
                {"id": id},
            )
            .mappings()
            .first()
        )
        return dict(row) if row else None

    def list(self, staff_id, status):
        w = []
        p = {}
        if staff_id:
            w += ["staff_id=:staff_id"]
            p["staff_id"] = staff_id
        if status:
            w += ["status=:status"]
            p["status"] = status
        return [
            dict(x)
            for x in self.session.execute(
                text(
                    "SELECT id,schedule_id AS `scheduleId`,staff_id AS `staffId`,work_date AS `workDate`,actual_hours AS `actualHours`,work_description AS `workDescription`,status,submitted_at AS `submittedAt`,approved_at AS `approvedAt`,version,created_at AS `createdAt`,updated_at AS `updatedAt` FROM daily_logs "
                    + ("WHERE " + " AND ".join(w) if w else "")
                    + " ORDER BY work_date DESC,id DESC"
                ),
                p,
            )
            .mappings()
            .all()
        ]

    def create(self, d):
        r = self.session.execute(
            text(
                "INSERT INTO daily_logs (schedule_id,staff_id,work_date,actual_hours,work_description) VALUES (:scheduleId,:staffId,:workDate,:actualHours,:workDescription)"
            ),
            d,
        )
        self.session.commit()
        return r.lastrowid

    def update(self, id, d):
        m = {
            "workDate": "work_date",
            "actualHours": "actual_hours",
            "workDescription": "work_description",
        }
        d = {m[k]: v for k, v in d.items() if k in m}
        self.session.execute(
            text(
                "UPDATE daily_logs SET "
                + ",".join(f"{k}=:{k}" for k in d)
                + ",version=version+1 WHERE id=:id"
            ),
            d | {"id": id},
        )
        self.session.commit()

    def delete(self, id):
        self.session.execute(text("DELETE FROM daily_logs WHERE id=:id"), {"id": id})
        self.session.commit()

    def submit(self, id):
        self.session.execute(
            text(
                "UPDATE daily_logs SET status='SUBMITTED',submitted_at=CURRENT_TIMESTAMP(6),version=version+1 WHERE id=:id"
            ),
            {"id": id},
        )
        self.session.commit()

    def review(self, id, user, decision, remark):
        self.session.execute(
            text(
                f"UPDATE daily_logs SET status=:d,approved_at={'CURRENT_TIMESTAMP(6)' if decision == 'APPROVED' else 'NULL'},version=version+1 WHERE id=:id"
            ),
            {"d": decision, "id": id},
        )
        self.session.execute(
            text(
                "INSERT INTO log_approvals (daily_log_id,approved_by_user_id,decision,remark) VALUES (:id,:u,:d,:r)"
            ),
            {"id": id, "u": user, "d": decision, "r": remark},
        )
        self.session.commit()
