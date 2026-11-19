import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";

// This route file intentionally contains no validation, SQL, or business rules.
export function createCourseRouter(controller) {
  const router = Router();
  // Scope admin authorization to course URLs only. This router is mounted at
  // /api/v1, so unscoped router.use() would accidentally block staff routes.
  router.use("/courses", authenticate, authorize("ADMIN"));
  router.route("/courses").get(controller.list).post(controller.create);
  router
    .route("/courses/:courseId")
    .get(controller.get)
    .patch(controller.update)
    .delete(controller.remove);
  return router;
}
