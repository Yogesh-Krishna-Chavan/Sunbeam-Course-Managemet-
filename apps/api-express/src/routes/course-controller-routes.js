import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

// This route file intentionally contains no validation, SQL, or business rules.
export function createCourseControllerRouter(controller) {
  const router = Router();
  router.use(authenticate, authorize('ADMIN'));
  router.route('/courses').get(controller.list).post(controller.create);
  router.route('/courses/:courseId').get(controller.get).patch(controller.update).delete(controller.archive);
  return router;
}
