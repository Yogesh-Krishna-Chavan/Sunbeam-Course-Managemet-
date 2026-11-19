export function createImportRepository(pool) {
  return {
    async assignmentActive(id) {
      const [r] = await pool.execute(
        "SELECT id FROM course_staff WHERE id=? AND is_active=TRUE",
        [id],
      );
      return Boolean(r[0]);
    },
    async createJob(userId, filename, total) {
      const [r] = await pool.execute(
        "INSERT INTO schedule_imports (uploaded_by_user_id,original_filename,total_rows) VALUES (?,?,?)",
        [userId, filename, total],
      );
      return r.insertId;
    },
    async addRow(job, rowNumber, row, errors) {
      await pool.execute(
        "INSERT INTO schedule_import_rows (schedule_import_id,row_number,assignment_id,starts_at,ends_at,location,session_type,is_valid,validation_errors) VALUES (?,?,?,?,?,?,?,?,?)",
        [
          job,
          rowNumber,
          row.assignmentId || null,
          row.startsAt || null,
          row.endsAt || null,
          row.location || null,
          row.sessionType || "LECTURE",
          !errors.length,
          JSON.stringify(errors),
        ],
      );
    },
    async summary(id, valid, total, status = "VALIDATED") {
      await pool.execute(
        "UPDATE schedule_imports SET status=?,valid_rows=?,invalid_rows=? WHERE id=?",
        [status, valid, total - valid, id],
      );
    },
    async job(id) {
      const [r] = await pool.execute(
        "SELECT id,original_filename AS originalFilename,status,total_rows AS totalRows,valid_rows AS validRows,invalid_rows AS invalidRows,created_at AS createdAt FROM schedule_imports WHERE id=?",
        [id],
      );
      return r[0] ?? null;
    },
    async rows(id) {
      const [r] = await pool.execute(
        "SELECT id,row_number AS rowNumber,assignment_id AS assignmentId,starts_at AS startsAt,ends_at AS endsAt,location,session_type AS sessionType,is_valid AS isValid,validation_errors AS validationErrors FROM schedule_import_rows WHERE schedule_import_id=? ORDER BY row_number",
        [id],
      );
      return r;
    },
    async rawRows(id) {
      const [r] = await pool.execute(
        "SELECT * FROM schedule_import_rows WHERE schedule_import_id=?",
        [id],
      );
      return r;
    },
    async updateRow(row, errors) {
      await pool.execute(
        "UPDATE schedule_import_rows SET is_valid=?,validation_errors=? WHERE id=?",
        [!errors.length, JSON.stringify(errors), row.id],
      );
    },
    async commit(id) {
      const c = await pool.getConnection();
      try {
        await c.beginTransaction();
        const [r] = await c.execute(
          "SELECT * FROM schedule_import_rows WHERE schedule_import_id=?",
          [id],
        );
        if (!r.length || r.some((x) => !x.is_valid)) return null;
        for (const x of r)
          await c.execute(
            'INSERT INTO schedules (course_staff_id,starts_at,ends_at,location,session_type,status,source) VALUES (?,?,?,?,?,"SCHEDULED","IMPORT")',
            [
              x.assignment_id,
              x.starts_at,
              x.ends_at,
              x.location,
              x.session_type,
            ],
          );
        await c.execute(
          'UPDATE schedule_imports SET status="COMMITTED" WHERE id=?',
          [id],
        );
        await c.commit();
        return r.length;
      } catch (e) {
        await c.rollback();
        throw e;
      } finally {
        c.release();
      }
    },
  };
}
