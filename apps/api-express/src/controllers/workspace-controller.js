import { sendSuccess } from "../lib/response.js";
export function createWorkspaceController(service) {
  const action = (method) => async (req, res, next) => {
    try {
      sendSuccess(res, 200, await service[method](req.auth.userId));
    } catch (error) {
      next(error);
    }
  };
  return {
    dashboard: action("dashboard"),
    assignments: action("assignments"),
    schedules: action("schedules"),
    today: action("today"),
  };
}
