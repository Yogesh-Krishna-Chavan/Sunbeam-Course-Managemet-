export function createWorkspaceRepository(pool) {
  return {
    async findStaffId(userId) {
      const [rows] = await pool.execute(
        "SELECT id FROM staff WHERE user_id=? AND is_active=TRUE",
        [userId],
      );
      return rows[0]?.id ?? null;
    },
    async dashboard(staffId) {
      const [[assignments], [today], [pending]] = await Promise.all([
        pool.execute(
          "SELECT COUNT(*) AS total FROM course_staff WHERE staff_id=? AND is_active=TRUE",
          [staffId],
        ),
        pool.execute(
          'SELECT COUNT(*) AS total FROM schedules s JOIN course_staff cs ON cs.id=s.course_staff_id WHERE cs.staff_id=? AND DATE(s.starts_at)=CURDATE() AND s.status="SCHEDULED"',
          [staffId],
        ),
        pool.execute(
          'SELECT COUNT(*) AS total FROM daily_logs WHERE staff_id=? AND status IN ("DRAFT","REJECTED")',
          [staffId],
        ),
      ]);
      return {
        activeAssignments: assignments[0].total,
        todaySchedules: today[0].total,
        pendingLogs: pending[0].total,
      };
    },
    async assignments(staffId) {
      const [rows] = await pool.execute(
        "SELECT cs.id,cs.course_id AS courseId,cs.module_id AS moduleId,cs.assigned_from AS assignedFrom,cs.assigned_to AS assignedTo,cs.assignment_role AS assignmentRole,c.code AS courseCode,c.name AS courseName,m.code AS moduleCode,m.name AS moduleName FROM course_staff cs JOIN courses c ON c.id=cs.course_id LEFT JOIN modules m ON m.id=cs.module_id WHERE cs.staff_id=? AND cs.is_active=TRUE ORDER BY cs.assigned_from DESC",
        [staffId],
      );
      return rows;
    },
    async schedules(staffId) {
      const [rows] = await pool.execute(
        "SELECT s.id,s.starts_at AS startsAt,s.ends_at AS endsAt,s.location,s.session_type AS sessionType,s.status,c.code AS courseCode,m.code AS moduleCode FROM schedules s JOIN course_staff cs ON cs.id=s.course_staff_id JOIN courses c ON c.id=cs.course_id LEFT JOIN modules m ON m.id=cs.module_id WHERE cs.staff_id=? ORDER BY s.starts_at DESC",
        [staffId],
      );
      return rows;
    },
    async today(staffId) {
      const [rows] = await pool.execute(
        'SELECT s.id,s.starts_at AS startsAt,s.ends_at AS endsAt,s.location,s.session_type AS sessionType,c.name AS courseName,m.name AS moduleName FROM schedules s JOIN course_staff cs ON cs.id=s.course_staff_id JOIN courses c ON c.id=cs.course_id LEFT JOIN modules m ON m.id=cs.module_id WHERE cs.staff_id=? AND DATE(s.starts_at)=CURDATE() AND s.status="SCHEDULED" ORDER BY s.starts_at',
        [staffId],
      );
      return rows;
    },
  };
}
