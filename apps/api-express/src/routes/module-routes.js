import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";

export function createModuleRouter(controller) {
  const router = Router();
  router.use("/courses", authenticate, authorize("ADMIN"));
  router.use("/modules", authenticate, authorize("ADMIN"));
  router
    .route("/courses/:courseId/modules")
    .get(controller.list)
    .post(controller.create);
  router
    .route("/modules/:moduleId")
    .get(controller.get)
    .patch(controller.update)
    .delete(controller.remove);
  return router;
}
