import { createApp } from './app.js';
import { pool } from './config/database.js';
import { env } from './config/env.js';
import { createStaffRepository } from './repositories/staff-repository.js';
import { createStaffService } from './services/staff-service.js';
import { createCourseRepository } from './repositories/course-repository.js';
import { createCourseService } from './services/course-service.js';
import { createCourseController } from './controllers/course-controller.js';
import { createModuleRepository } from './repositories/module-repository.js';
import { createModuleService } from './services/module-service.js';
import { createModuleController } from './controllers/module-controller.js';
import { createAuthRepository } from './repositories/auth-repository.js';
import { createAuthService } from './services/auth-service.js';
import { createAuthController } from './controllers/auth-controller.js';

// Compose dependencies in one place. Routes never create their own database pool.
const staffRepository = createStaffRepository(pool);
const staffService = createStaffService({ repository: staffRepository, bcryptRounds: env.bcryptRounds });
const courseRepository = createCourseRepository(pool);
const courseController = createCourseController(createCourseService(courseRepository));
const moduleController = createModuleController(createModuleService(createModuleRepository(pool), courseRepository));
const authController = createAuthController(createAuthService(createAuthRepository(pool), env));
const app = createApp({ staffService, courseController, moduleController, authController });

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
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
