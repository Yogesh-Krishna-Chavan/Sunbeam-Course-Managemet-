import { AppError } from "../lib/app-error.js";
export function createImportService(repo) {
  async function validate(row) {
    const e = [];
    if (!Number(row.assignmentId)) e.push("assignmentId is required");
    if (
      !row.startsAt ||
      !row.endsAt ||
      new Date(row.endsAt) <= new Date(row.startsAt)
    )
      e.push("Invalid date range");
    if (!e.length && !(await repo.assignmentActive(row.assignmentId)))
      e.push("Active assignment not found");
    return e;
  }
  async function details(id) {
    const job = await repo.job(id);
    if (!job)
      throw new AppError(404, "IMPORT_NOT_FOUND", "Schedule import not found.");
    return { ...job, rows: await repo.rows(id) };
  }
  return {
    async create(userId, filename, rows) {
      const id = await repo.createJob(userId, filename, rows.length);
      let valid = 0;
      for (let i = 0; i < rows.length; i++) {
        const e = await validate(rows[i]);
        if (!e.length) valid++;
        await repo.addRow(id, i + 2, rows[i], e);
      }
      await repo.summary(id, valid, rows.length);
      return {
        id: String(id),
        totalRows: rows.length,
        validRows: valid,
        invalidRows: rows.length - valid,
      };
    },
    details,
    async revalidate(id) {
      const rows = await repo.rawRows(id);
      if (!rows.length)
        throw new AppError(
          404,
          "IMPORT_NOT_FOUND",
          "Schedule import not found.",
        );
      let valid = 0;
      for (const row of rows) {
        const e = await validate({
          assignmentId: row.assignment_id,
          startsAt: row.starts_at,
          endsAt: row.ends_at,
        });
        if (!e.length) valid++;
        await repo.updateRow(row, e);
      }
      await repo.summary(id, valid, rows.length);
      return {
        id: String(id),
        totalRows: rows.length,
        validRows: valid,
        invalidRows: rows.length - valid,
      };
    },
    async commit(id) {
      const rows = await repo.commit(id);
      if (!rows)
        throw new AppError(
          409,
          "IMPORT_NOT_VALID",
          "All import rows must be valid before commit.",
        );
      return { id: String(id), committedRows: rows };
    },
  };
}
