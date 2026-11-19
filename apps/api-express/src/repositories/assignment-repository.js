const assignmentColumns = `cs.id, cs.staff_id AS staffId, cs.course_id AS courseId, cs.module_id AS moduleId,
  cs.assigned_from AS assignedFrom, cs.assigned_to AS assignedTo, cs.assignment_role AS assignmentRole,
  cs.is_active AS isActive, cs.created_at AS createdAt, cs.updated_at AS updatedAt`;
const scheduleColumns = `id, course_staff_id AS assignmentId, starts_at AS startsAt, ends_at AS endsAt,
  location, session_type AS sessionType, status, source, created_at AS createdAt, updated_at AS updatedAt`;

export function createAssignmentRepository(pool) {
  return {
    async findAssignment(id) {
      const [rows] = await pool.execute(
        `SELECT ${assignmentColumns} FROM course_staff cs WHERE cs.id=?`,
        [id],
      );
      return rows[0] ?? null;
    },
    async listAssignments({ staffId, courseId, isActive }) {
      const where = [],
        values = [];
      if (staffId) {
        where.push("cs.staff_id=?");
        values.push(staffId);
      }
      if (courseId) {
        where.push("cs.course_id=?");
        values.push(courseId);
      }
      if (isActive !== undefined) {
        where.push("cs.is_active=?");
        values.push(isActive);
      }
      const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
      const [rows] = await pool.execute(
        `SELECT ${assignmentColumns} FROM course_staff cs ${clause} ORDER BY cs.assigned_from DESC, cs.id DESC`,
        values,
      );
      return rows;
    },
    async createAssignment(data) {
      const [result] = await pool.execute(
        "INSERT INTO course_staff (staff_id,course_id,module_id,assigned_from,assigned_to,assignment_role,is_active) VALUES (?,?,?,?,?,?,TRUE)",
        [
          data.staffId,
          data.courseId,
          data.moduleId ?? null,
          data.assignedFrom,
          data.assignedTo ?? null,
          data.assignmentRole ?? "INSTRUCTOR",
        ],
      );
      return result.insertId;
    },
    async updateAssignment(id, data) {
      const map = {
        assignedTo: "assigned_to",
        assignmentRole: "assignment_role",
        isActive: "is_active",
      };
      const fields = [],
        values = [];
      for (const [key, column] of Object.entries(map))
        if (data[key] !== undefined) {
          fields.push(`${column}=?`);
          values.push(data[key]);
        }
      if (fields.length)
        await pool.execute(
          `UPDATE course_staff SET ${fields.join(", ")} WHERE id=?`,
          [...values, id],
        );
    },
    async hasSchedules(id) {
      const [rows] = await pool.execute(
        "SELECT COUNT(*) AS total FROM schedules WHERE course_staff_id = ?",
        [id],
      );
      return Number(rows[0].total) > 0;
    },
    async removeAssignment(id) {
      const [result] = await pool.execute(
        "DELETE FROM course_staff WHERE id = ?",
        [id],
      );
      return result.affectedRows > 0;
    },
    async findSchedule(id) {
      const [rows] = await pool.execute(
        `SELECT ${scheduleColumns} FROM schedules WHERE id=?`,
        [id],
      );
      return rows[0] ?? null;
    },
    async listSchedules({ assignmentId, status }) {
      const where = [],
        values = [];
      if (assignmentId) {
        where.push("course_staff_id=?");
        values.push(assignmentId);
      }
      if (status) {
        where.push("status=?");
        values.push(status);
      }
      const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
      const [rows] = await pool.execute(
        `SELECT ${scheduleColumns} FROM schedules ${clause} ORDER BY starts_at DESC`,
        values,
      );
      return rows;
    },
    async createSchedule(data) {
      const [result] = await pool.execute(
        "INSERT INTO schedules (course_staff_id,starts_at,ends_at,location,session_type,status,source) VALUES (?,?,?,?,?,?,?)",
        [
          data.assignmentId,
          data.startsAt,
          data.endsAt,
          data.location ?? null,
          data.sessionType ?? "LECTURE",
          data.status ?? "SCHEDULED",
          "MANUAL",
        ],
      );
      return result.insertId;
    },
    async updateSchedule(id, data) {
      const map = {
        startsAt: "starts_at",
        endsAt: "ends_at",
        location: "location",
        sessionType: "session_type",
        status: "status",
      };
      const fields = [],
        values = [];
      for (const [key, column] of Object.entries(map))
        if (data[key] !== undefined) {
          fields.push(`${column}=?`);
          values.push(data[key]);
        }
      if (fields.length)
        await pool.execute(
          `UPDATE schedules SET ${fields.join(", ")} WHERE id=?`,
          [...values, id],
        );
    },
    async cancelSchedule(id) {
      const [result] = await pool.execute(
        "UPDATE schedules SET status='CANCELLED' WHERE id=?",
        [id],
      );
      return result.affectedRows > 0;
    },
  };
}
