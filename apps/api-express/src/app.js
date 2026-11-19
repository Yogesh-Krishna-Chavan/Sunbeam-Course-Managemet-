import express from "express";
import { cors } from "./middleware/cors.js";
import { createStaffController } from "./controllers/staff-controller.js";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { createStaffRouter } from "./routes/staff-routes.js";
import { createAuthRouter } from "./routes/auth-routes.js";
import { createCourseRouter } from "./routes/course-routes.js";
import { createModuleRouter } from "./routes/module-routes.js";
import { createAssignmentRouter } from "./routes/assignment-routes.js";
import { createWorkspaceRouter } from "./routes/workspace-routes.js";
import { createDailyLogRouter } from "./routes/daily-log-routes.js";
import { createReportRouter } from "./routes/report-routes.js";
import { createImportRouter } from "./routes/import-routes.js";

export function createApp({
  staffService,
  courseController,
  moduleController,
  authController,
  assignmentController,
  workspaceController,
  dailyLogController,
  reportController,
  importController,
  pool,
  corsOrigins = ["http://localhost:5173"],
}) {
  const app = express();

  // Do not expose the framework name in HTTP response headers.
  app.disable("x-powered-by");

  // Must run before all routes so browser preflight requests are answered.
  app.use(cors(corsOrigins));

  // Parse JSON before API routes access req.body.
  app.use(express.json({ limit: "100kb" }));
  app.get("/health", (_req, res) =>
    res.status(200).json({ success: true, data: { status: "ok" } }),
  );
  app.get("/ready", (_req, res) =>
    res.status(200).json({ success: true, data: { status: "ready" } }),
  );
  app.use("/api/v1/auth", createAuthRouter(authController));
  app.use("/api/v1", createCourseRouter(courseController));
  app.use("/api/v1", createModuleRouter(moduleController));
  app.use("/api/v1", createAssignmentRouter(assignmentController));
  app.use("/api/v1", createWorkspaceRouter(workspaceController));
  app.use("/api/v1", createDailyLogRouter(dailyLogController));
  app.use("/api/v1", createReportRouter(reportController));
  app.use("/api/v1", createImportRouter(importController));
  app.use(
    "/api/v1/staff",
    createStaffRouter(createStaffController(staffService)),
  );
  // These must stay last: unmatched requests first become 404s, then every error
  // is converted to the standard { success: false, error: ... } response.
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
