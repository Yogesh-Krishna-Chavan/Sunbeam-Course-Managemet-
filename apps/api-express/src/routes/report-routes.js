import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
export function createReportRouter(c) {
  const r = Router();
  r.use("/reports", authenticate, authorize("ADMIN"));
  r.get("/reports/workload", c.workload);
  r.get("/reports/course-tracking", c.courseTracking);
  r.get("/reports/pending-logs", c.pendingLogs);
  r.get("/reports/completion", c.completion);
  return r;
}
