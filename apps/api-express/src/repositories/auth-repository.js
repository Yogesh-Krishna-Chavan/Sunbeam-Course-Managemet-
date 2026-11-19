export function createAuthRepository(pool) {
  return {
    async findActiveUserByEmail(email) {
      const [r] = await pool.execute(
        "SELECT u.id,u.email,u.password_hash,r.code AS role FROM users u JOIN roles r ON r.id=u.role_id WHERE u.email=? AND u.is_active=TRUE LIMIT 1",
        [email],
      );
      return r[0] ?? null;
    },
    async updateLastLogin(id) {
      await pool.execute(
        "UPDATE users SET last_login_at=CURRENT_TIMESTAMP(6) WHERE id=?",
        [id],
      );
    },
    async findUserProfile(id) {
      const [r] = await pool.execute(
        "SELECT u.id,u.email,r.code AS role,u.is_active AS isActive,s.id AS staffId,s.employee_code AS employeeCode,s.first_name AS firstName,s.last_name AS lastName FROM users u JOIN roles r ON r.id=u.role_id LEFT JOIN staff s ON s.user_id=u.id WHERE u.id=? LIMIT 1",
        [id],
      );
      return r[0] ?? null;
    },
  };
}
