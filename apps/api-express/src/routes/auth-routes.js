import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
export function createAuthRouter(controller) {
  const router = Router();
  router.post("/login", controller.login);
  router.post("/logout", authenticate, controller.logout);
  router.get("/me", authenticate, controller.me);
  return router;
}
