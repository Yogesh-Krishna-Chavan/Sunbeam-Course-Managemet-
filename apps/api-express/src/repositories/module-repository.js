const columns =
  "id, course_id AS courseId, code, name, description, planned_hours AS plannedHours, sequence_no AS sequenceNo, status, created_at AS createdAt, updated_at AS updatedAt";
export function createModuleRepository(pool) {
  return {
    async findById(id) {
      const [r] = await pool.execute(
        `SELECT ${columns} FROM modules WHERE id=?`,
        [id],
      );
      return r[0] ?? null;
    },
    async findByCourse(courseId) {
      const [r] = await pool.execute(
        `SELECT ${columns} FROM modules WHERE course_id=? ORDER BY sequence_no,id`,
        [courseId],
      );
      return r;
    },
    async create(courseId, d) {
      const [r] = await pool.execute(
        "INSERT INTO modules (course_id,code,name,description,planned_hours,sequence_no,status) VALUES (?,?,?,?,?,?,?)",
        [
          courseId,
          d.code,
          d.name,
          d.description ?? null,
          d.plannedHours,
          d.sequenceNo,
          d.status ?? "PLANNED",
        ],
      );
      return r.insertId;
    },
    async update(id, d) {
      const map = {
          code: "code",
          name: "name",
          description: "description",
          plannedHours: "planned_hours",
          sequenceNo: "sequence_no",
          status: "status",
        },
        f = [],
        v = [];
      for (const [k, c] of Object.entries(map))
        if (d[k] !== undefined) {
          f.push(`${c}=?`);
          v.push(d[k]);
        }
      await pool.execute(`UPDATE modules SET ${f.join(",")} WHERE id=?`, [
        ...v,
        id,
      ]);
    },
    async hasAssignments(id) {
      const [rows] = await pool.execute(
        "SELECT COUNT(*) AS total FROM course_staff WHERE module_id = ?",
        [id],
      );
      return Number(rows[0].total) > 0;
    },
    async remove(id) {
      const [result] = await pool.execute("DELETE FROM modules WHERE id = ?", [id]);
      return result.affectedRows > 0;
    },
  };
}
