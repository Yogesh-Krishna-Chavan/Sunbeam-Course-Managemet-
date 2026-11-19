const staffColumns = `
  s.id, s.employee_code AS employeeCode, s.first_name AS firstName, s.last_name AS lastName,
  s.phone, s.designation, s.is_active AS isActive, s.created_at AS createdAt, s.updated_at AS updatedAt,
  u.id AS userId, u.email, u.role_id AS roleId`;

export function createStaffRepository(pool) {
  return {
    async inTransaction(work) {
      // A staff user has two rows (users + staff), so they must succeed or fail together.
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        const result = await work(connection);
        await connection.commit();
        return result;
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },

    async findStaffRole(executor) {
      const [rows] = await executor.execute(
        "SELECT id FROM roles WHERE code = ? LIMIT 1",
        ["STAFF"],
      );
      return rows[0] ?? null;
    },

    async createUser(executor, { roleId, email, passwordHash }) {
      const [result] = await executor.execute(
        "INSERT INTO users (role_id, email, password_hash) VALUES (?, ?, ?)",
        [roleId, email, passwordHash],
      );
      return result.insertId;
    },

    async createStaff(executor, values) {
      const [result] = await executor.execute(
        `INSERT INTO staff (user_id, employee_code, first_name, last_name, phone, designation)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          values.userId,
          values.employeeCode,
          values.firstName,
          values.lastName,
          values.phone ?? null,
          values.designation ?? null,
        ],
      );
      return result.insertId;
    },

    async findById(staffId, executor = pool) {
      const [rows] = await executor.execute(
        `SELECT ${staffColumns} FROM staff s JOIN users u ON u.id = s.user_id WHERE s.id = ? LIMIT 1`,
        [staffId],
      );
      return rows[0] ?? null;
    },

    async list({ page, pageSize, search, isActive }, executor = pool) {
      const where = [];
      const values = [];
      if (search) {
        where.push(
          "(s.first_name LIKE ? OR s.last_name LIKE ? OR CONCAT(s.first_name, ' ', s.last_name) LIKE ? OR u.email LIKE ?)",
        );
        const term = `%${search}%`;
        values.push(term, term, term, term);
      }
      if (isActive !== undefined) {
        where.push("s.is_active = ?");
        values.push(isActive);
      }
      const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
      const [rows] = await executor.execute(
        `SELECT ${staffColumns} FROM staff s JOIN users u ON u.id = s.user_id
         ${clause} ORDER BY s.last_name, s.first_name, s.id LIMIT ? OFFSET ?`,
        [...values, pageSize, (page - 1) * pageSize],
      );
      const [countRows] = await executor.execute(
        `SELECT COUNT(*) AS total FROM staff s JOIN users u ON u.id = s.user_id ${clause}`,
        values,
      );
      return { rows, total: Number(countRows[0].total) };
    },

    async updateUser(executor, userId, values) {
      // Column names come from this fixed map; only values come from the request.
      const fields = [];
      const parameters = [];
      if (values.email !== undefined) {
        fields.push("email = ?");
        parameters.push(values.email);
      }
      if (values.passwordHash !== undefined) {
        fields.push("password_hash = ?");
        parameters.push(values.passwordHash);
      }
      if (!fields.length) return;
      parameters.push(userId);
      await executor.execute(
        `UPDATE users SET ${fields.join(", ")} WHERE id = ?`,
        parameters,
      );
    },

    async updateStaff(executor, staffId, values) {
      const fields = [];
      const parameters = [];
      const columnMap = {
        employeeCode: "employee_code",
        firstName: "first_name",
        lastName: "last_name",
        phone: "phone",
        designation: "designation",
      };
      for (const [key, column] of Object.entries(columnMap)) {
        if (values[key] !== undefined) {
          fields.push(`${column} = ?`);
          parameters.push(values[key]);
        }
      }
      if (!fields.length) return;
      parameters.push(staffId);
      await executor.execute(
        `UPDATE staff SET ${fields.join(", ")} WHERE id = ?`,
        parameters,
      );
    },

    async setActive(executor, staffId, isActive) {
      const [result] = await executor.execute(
        "UPDATE staff SET is_active = ? WHERE id = ?",
        [isActive, staffId],
      );
      if (result.affectedRows) {
        await executor.execute(
          "UPDATE users u JOIN staff s ON s.user_id = u.id SET u.is_active = ? WHERE s.id = ?",
          [isActive, staffId],
        );
      }
      return result.affectedRows > 0;
    },

    async hasRelatedWork(executor, staffId) {
      const [[assignments], [logs]] = await Promise.all([
        executor.execute(
          "SELECT COUNT(*) AS total FROM course_staff WHERE staff_id = ?",
          [staffId],
        ),
        executor.execute(
          "SELECT COUNT(*) AS total FROM daily_logs WHERE staff_id = ?",
          [staffId],
        ),
      ]);
      return Number(assignments[0].total) > 0 || Number(logs[0].total) > 0;
    },

    async deleteStaffAndUser(executor, staffId, userId) {
      // Delete profile first, then the login account. Both are in one
      // transaction and related-work checks run before this method.
      await executor.execute("DELETE FROM staff WHERE id = ?", [staffId]);
      await executor.execute("DELETE FROM users WHERE id = ?", [userId]);
    },
  };
}
