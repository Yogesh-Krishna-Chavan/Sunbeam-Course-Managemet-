import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";

export function createStaffRouter(controller) {
  const router = Router();
  router.use(authenticate, authorize("ADMIN"));
  router.route("/").get(controller.list).post(controller.create);
  router
    .route("/:staffId")
    .get(controller.getById)
    .patch(controller.update)
    .delete(controller.remove);
  return router;
}
