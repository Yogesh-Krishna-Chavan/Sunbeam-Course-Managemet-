const columns =
  "id, code, name, description, start_date AS startDate, end_date AS endDate, status, created_at AS createdAt, updated_at AS updatedAt";

export function createCourseRepository(pool) {
  return {
    async findById(id) {
      const [rows] = await pool.execute(
        `SELECT ${columns} FROM courses WHERE id = ?`,
        [id],
      );
      return rows[0] ?? null;
    },
    async create(data) {
      const [result] = await pool.execute(
        "INSERT INTO courses (code,name,description,start_date,end_date,status) VALUES (?,?,?,?,?,?)",
        [
          data.code,
          data.name,
          data.description ?? null,
          data.startDate,
          data.endDate,
          data.status ?? "PLANNED",
        ],
      );
      return result.insertId;
    },
    async update(id, data) {
      const map = {
        code: "code",
        name: "name",
        description: "description",
        startDate: "start_date",
        endDate: "end_date",
        status: "status",
      };
      const fields = [],
        values = [];
      for (const [key, column] of Object.entries(map))
        if (data[key] !== undefined) {
          fields.push(`${column} = ?`);
          values.push(data[key]);
        }
      await pool.execute(
        `UPDATE courses SET ${fields.join(", ")} WHERE id = ?`,
        [...values, id],
      );
    },
    async hasRelatedRecords(id) {
      const [[modules], [assignments]] = await Promise.all([
        pool.execute("SELECT COUNT(*) AS total FROM modules WHERE course_id = ?", [id]),
        pool.execute(
          "SELECT COUNT(*) AS total FROM course_staff WHERE course_id = ?",
          [id],
        ),
      ]);
      return Number(modules[0].total) > 0 || Number(assignments[0].total) > 0;
    },
    async remove(id) {
      const [result] = await pool.execute("DELETE FROM courses WHERE id = ?", [id]);
      return result.affectedRows > 0;
    },
    async list({ page, pageSize, search, status }) {
      const where = [],
        values = [];
      if (search) {
        where.push("(code LIKE ? OR name LIKE ?)");
        values.push(`%${search}%`, `%${search}%`);
      }
      if (status) {
        where.push("status = ?");
        values.push(status);
      }
      const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
      const [rows] = await pool.execute(
        `SELECT ${columns} FROM courses ${clause} ORDER BY start_date DESC LIMIT ? OFFSET ?`,
        [...values, pageSize, (page - 1) * pageSize],
      );
      const [count] = await pool.execute(
        `SELECT COUNT(*) AS total FROM courses ${clause}`,
        values,
      );
      return { rows, total: Number(count[0].total) };
    },
  };
}
