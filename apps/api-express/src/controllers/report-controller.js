import { sendSuccess } from "../lib/response.js";
export function createReportController(service) {
  const action = (name) => async (_req, res, next) => {
    try {
      sendSuccess(res, 200, await service[name]());
    } catch (error) {
      next(error);
    }
  };
  return {
    workload: action("workload"),
    courseTracking: action("courseTracking"),
    pendingLogs: action("pendingLogs"),
    completion: action("completion"),
  };
}
