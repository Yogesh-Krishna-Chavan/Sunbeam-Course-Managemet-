import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
export function createWorkspaceRouter(controller) {
  const router = Router();
  router.get("/dashboard", authenticate, controller.dashboard);
  router.get("/me/assignments", authenticate, controller.assignments);
  router.get("/me/schedules", authenticate, controller.schedules);
  router.get("/me/today", authenticate, controller.today);
  return router;
}
