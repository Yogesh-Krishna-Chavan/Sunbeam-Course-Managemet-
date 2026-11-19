import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import {
  assignmentBody,
  scheduleBody,
} from "../validators/assignment-validator.js";
export function createAssignmentRouter(controller) {
  const r = Router();
  r.use("/assignments", authenticate, authorize("ADMIN"));
  r.use("/schedules", authenticate, authorize("ADMIN"));
  const validateAssignment = (creating) => (req, _res, next) => {
    try {
      req.body = assignmentBody(req.body, creating);
      next();
    } catch (e) {
      next(e);
    }
  };
  const validateSchedule = (creating) => (req, _res, next) => {
    try {
      req.body = scheduleBody(req.body, creating);
      next();
    } catch (e) {
      next(e);
    }
  };
  r.get("/assignments", controller.listAssignments);
  r.post("/assignments", validateAssignment(true), controller.createAssignment);
  r.get("/assignments/:assignmentId", controller.getAssignment);
  r.patch(
    "/assignments/:assignmentId",
    validateAssignment(false),
    controller.updateAssignment,
  );
  r.delete("/assignments/:assignmentId", controller.removeAssignment);
  r.get("/schedules", controller.listSchedules);
  r.post("/schedules", validateSchedule(true), controller.createSchedule);
  r.get("/schedules/:scheduleId", controller.getSchedule);
  r.patch(
    "/schedules/:scheduleId",
    validateSchedule(false),
    controller.updateSchedule,
  );
  r.delete("/schedules/:scheduleId", controller.cancelSchedule);
  return r;
}
