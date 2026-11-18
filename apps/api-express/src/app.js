import express from 'express';
import { createStaffController } from './controllers/staff-controller.js';
import { errorHandler, notFound } from './middleware/error-handler.js';
import { createStaffRouter } from './routes/staff-routes.js';
import { createAuthRouter } from './routes/auth-routes.js';
import { createCourseControllerRouter } from './routes/course-controller-routes.js';
import { createModuleRouter } from './routes/module-routes.js';

export function createApp({ staffService, courseController, moduleController, authController }) {
  const app = express();

  // Do not expose the framework name in HTTP response headers.
  app.disable('x-powered-by');

  // Parse JSON before API routes access req.body.
  app.use(express.json({ limit: '100kb' }));
  app.get('/health', (_req, res) => res.status(200).json({ success: true, data: { status: 'ok' } }));
  app.get('/ready', (_req, res) => res.status(200).json({ success: true, data: { status: 'ready' } }));
  app.use('/api/v1/auth', createAuthRouter(authController));
  app.use('/api/v1', createCourseControllerRouter(courseController));
  app.use('/api/v1', createModuleRouter(moduleController));
  app.use('/api/v1/staff', createStaffRouter(createStaffController(staffService)));
  // These must stay last: unmatched requests first become 404s, then every error
  // is converted to the standard { success: false, error: ... } response.
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
