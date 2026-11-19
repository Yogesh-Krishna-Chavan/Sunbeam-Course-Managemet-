export function createReportRepository(pool) {
  return {
    async workload() {
      const [r] = await pool.execute(
        `SELECT s.id AS staffId,s.employee_code AS employeeCode,CONCAT(s.first_name,' ',s.last_name) AS staffName,COUNT(DISTINCT cs.id) AS activeAssignments,COALESCE(SUM(CASE WHEN dl.status='APPROVED' THEN dl.actual_hours ELSE 0 END),0) AS approvedHours,COALESCE(SUM(CASE WHEN dl.status IN ('DRAFT','SUBMITTED','REJECTED') THEN dl.actual_hours ELSE 0 END),0) AS pendingHours FROM staff s LEFT JOIN course_staff cs ON cs.staff_id=s.id AND cs.is_active=TRUE LEFT JOIN daily_logs dl ON dl.staff_id=s.id GROUP BY s.id ORDER BY s.last_name,s.first_name`,
      );
      return r;
    },
    async courseTracking() {
      const [r] = await pool.execute(
        `SELECT c.id AS courseId,c.code,c.name,c.status,COUNT(DISTINCT m.id) AS totalModules,COUNT(DISTINCT CASE WHEN m.status='COMPLETED' THEN m.id END) AS completedModules,COUNT(DISTINCT cs.staff_id) AS assignedStaff,COUNT(DISTINCT sch.id) AS schedules,COUNT(DISTINCT CASE WHEN dl.status='APPROVED' THEN dl.id END) AS approvedLogs FROM courses c LEFT JOIN modules m ON m.course_id=c.id LEFT JOIN course_staff cs ON cs.course_id=c.id AND cs.is_active=TRUE LEFT JOIN schedules sch ON sch.course_staff_id=cs.id LEFT JOIN daily_logs dl ON dl.schedule_id=sch.id GROUP BY c.id ORDER BY c.start_date DESC`,
      );
      return r;
    },
    async pendingLogs() {
      const [r] = await pool.execute(
        `SELECT dl.id AS logId,dl.work_date AS workDate,dl.actual_hours AS actualHours,dl.work_description AS workDescription,dl.status,s.id AS staffId,CONCAT(s.first_name,' ',s.last_name) AS staffName,c.code AS courseCode,m.code AS moduleCode FROM daily_logs dl JOIN staff s ON s.id=dl.staff_id JOIN schedules sch ON sch.id=dl.schedule_id JOIN course_staff cs ON cs.id=sch.course_staff_id JOIN courses c ON c.id=cs.course_id LEFT JOIN modules m ON m.id=cs.module_id WHERE dl.status IN ('DRAFT','SUBMITTED','REJECTED') ORDER BY dl.work_date DESC,dl.id DESC`,
      );
      return r;
    },
    async completion() {
      const [[r]] = await pool.execute(
        `SELECT (SELECT COUNT(*) FROM courses) AS courses,(SELECT COUNT(*) FROM courses WHERE status='COMPLETED') AS completedCourses,(SELECT COUNT(*) FROM modules) AS modules,(SELECT COUNT(*) FROM modules WHERE status='COMPLETED') AS completedModules,(SELECT COUNT(*) FROM schedules WHERE status='COMPLETED') AS completedSchedules,(SELECT COUNT(*) FROM daily_logs WHERE status='APPROVED') AS approvedLogs,(SELECT COALESCE(SUM(actual_hours),0) FROM daily_logs WHERE status='APPROVED') AS approvedHours`,
      );
      return r;
    },
  };
}
