import api from "../lib/api";
const unwrap = (request) => request.then(({ data }) => data.data);
export const getWorkloadReport = () => unwrap(api.get("/reports/workload"));
export const getCourseTrackingReport = () => unwrap(api.get("/reports/course-tracking"));
export const getPendingLogsReport = () => unwrap(api.get("/reports/pending-logs"));
export const getCompletionReport = () => unwrap(api.get("/reports/completion"));
