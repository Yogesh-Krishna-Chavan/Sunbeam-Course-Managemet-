import express from 'express';
import { createStaffController } from './controllers/staff-controller.js';
import { errorHandler, notFound } from './middleware/error-handler.js';
import { createStaffRouter } from './routes/staff-routes.js';

export function createApp({ staffService }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));
  app.get('/health', (_req, res) => res.status(200).json({ success: true, data: { status: 'ok' } }));
  app.use('/api/v1/staff', createStaffRouter(createStaffController(staffService)));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
