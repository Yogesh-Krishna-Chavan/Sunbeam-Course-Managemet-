import { createApp } from "./app.js";
import { pool } from "./config/database.js";
import { env } from "./config/env.js";
import { createStaffRepository } from "./repositories/staff-repository.js";
import { createStaffService } from "./services/staff-service.js";
import { createCourseRepository } from "./repositories/course-repository.js";
import { createCourseService } from "./services/course-service.js";
import { createCourseController } from "./controllers/course-controller.js";
import { createModuleRepository } from "./repositories/module-repository.js";
import { createModuleService } from "./services/module-service.js";
import { createModuleController } from "./controllers/module-controller.js";
import { createAuthRepository } from "./repositories/auth-repository.js";
import { createAuthService } from "./services/auth-service.js";
import { createAuthController } from "./controllers/auth-controller.js";
import { createWorkspaceRepository } from "./repositories/workspace-repository.js";
import { createWorkspaceService } from "./services/workspace-service.js";
import { createWorkspaceController } from "./controllers/workspace-controller.js";
import { createDailyLogRepository } from "./repositories/daily-log-repository.js";
import { createDailyLogService } from "./services/daily-log-service.js";
import { createDailyLogController } from "./controllers/daily-log-controller.js";
import { createReportRepository } from "./repositories/report-repository.js";
import { createReportService } from "./services/report-service.js";
import { createReportController } from "./controllers/report-controller.js";
import { createImportRepository } from "./repositories/import-repository.js";
import { createImportService } from "./services/import-service.js";
import { createImportController } from "./controllers/import-controller.js";
import { createAssignmentRepository } from "./repositories/assignment-repository.js";
import { createAssignmentService } from "./services/assignment-service.js";
import { createAssignmentController } from "./controllers/assignment-controller.js";

// Compose dependencies in one place. Routes never create their own database pool.
const staffRepository = createStaffRepository(pool);
const staffService = createStaffService({
  repository: staffRepository,
  bcryptRounds: env.bcryptRounds,
});
const courseRepository = createCourseRepository(pool);
const courseController = createCourseController(
  createCourseService(courseRepository),
);
const moduleController = createModuleController(
  createModuleService(createModuleRepository(pool), courseRepository),
);
const authController = createAuthController(
  createAuthService(createAuthRepository(pool), env),
);
const assignmentController = createAssignmentController(
  createAssignmentService(createAssignmentRepository(pool)),
);
const workspaceController = createWorkspaceController(
  createWorkspaceService(createWorkspaceRepository(pool)),
);
const dailyLogController = createDailyLogController(
  createDailyLogService(createDailyLogRepository(pool)),
);
const reportController = createReportController(
  createReportService(createReportRepository(pool)),
);
const importController = createImportController(
  createImportService(createImportRepository(pool)),
);
const app = createApp({
  staffService,
  courseController,
  moduleController,
  authController,
  assignmentController,
  workspaceController,
  dailyLogController,
  reportController,
  importController,
  pool,
  corsOrigins: env.corsOrigins,
});

const server = app.listen(env.port, () => {
  console.log(`Sunbeam Express API listening on port ${env.port}`);
});

async function shutdown() {
  // Stop accepting new HTTP requests before releasing MySQL connections.
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
