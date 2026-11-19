import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
export function createDailyLogRouter(c) {
  const r = Router();
  r.use("/daily-logs", authenticate);
  r.get("/daily-logs", c.list);
  r.post("/daily-logs", c.create);
  r.get("/daily-logs/:logId", c.get);
  r.patch("/daily-logs/:logId", c.update);
  r.delete("/daily-logs/:logId", c.remove);
  r.post("/daily-logs/:logId/submit", c.submit);
  r.post("/daily-logs/:logId/resubmit", c.resubmit);
  r.post("/daily-logs/:logId/approve", c.approve);
  r.post("/daily-logs/:logId/reject", c.reject);
  return r;
}
