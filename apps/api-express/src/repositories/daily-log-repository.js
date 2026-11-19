const fields =
  "id,schedule_id AS scheduleId,staff_id AS staffId,work_date AS workDate,actual_hours AS actualHours,work_description AS workDescription,status,submitted_at AS submittedAt,approved_at AS approvedAt,version,created_at AS createdAt,updated_at AS updatedAt";
export function createDailyLogRepository(pool) {
  return {
    async staffId(userId) {
      const [r] = await pool.execute(
        "SELECT id FROM staff WHERE user_id=? AND is_active=TRUE",
        [userId],
      );
      return r[0]?.id ?? null;
    },
    async find(id) {
      const [r] = await pool.execute(
        `SELECT ${fields} FROM daily_logs WHERE id=?`,
        [id],
      );
      return r[0] ?? null;
    },
    async list(staffId, status) {
      const w = [],
        v = [];
      if (staffId) {
        w.push("staff_id=?");
        v.push(staffId);
      }
      if (status) {
        w.push("status=?");
        v.push(status);
      }
      const [r] = await pool.execute(
        `SELECT ${fields} FROM daily_logs ${w.length ? "WHERE " + w.join(" AND ") : ""} ORDER BY work_date DESC`,
        v,
      );
      return r;
    },
    async create(data) {
      const [r] = await pool.execute(
        "INSERT INTO daily_logs (schedule_id,staff_id,work_date,actual_hours,work_description) VALUES (?,?,?,?,?)",
        [
          data.scheduleId,
          data.staffId,
          data.workDate,
          data.actualHours,
          data.workDescription,
        ],
      );
      return r.insertId;
    },
    async update(id, data) {
      const map = {
          workDate: "work_date",
          actualHours: "actual_hours",
          workDescription: "work_description",
        },
        f = [],
        v = [];
      for (const [k, c] of Object.entries(map))
        if (data[k] !== undefined) {
          f.push(`${c}=?`);
          v.push(data[k]);
        }
      await pool.execute(
        `UPDATE daily_logs SET ${f.join(",")},version=version+1 WHERE id=?`,
        [...v, id],
      );
    },
    async remove(id) {
      await pool.execute("DELETE FROM daily_logs WHERE id=?", [id]);
    },
    async submit(id) {
      await pool.execute(
        "UPDATE daily_logs SET status='SUBMITTED',submitted_at=CURRENT_TIMESTAMP(6),version=version+1 WHERE id=?",
        [id],
      );
    },
    async review(id, userId, decision, remark) {
      await pool.execute(
        `UPDATE daily_logs SET status=?,approved_at=${decision === "APPROVED" ? "CURRENT_TIMESTAMP(6)" : "NULL"},version=version+1 WHERE id=?`,
        [decision, id],
      );
      await pool.execute(
        "INSERT INTO log_approvals (daily_log_id,approved_by_user_id,decision,remark) VALUES (?,?,?,?)",
        [id, userId, decision, remark ?? null],
      );
    },
  };
}
