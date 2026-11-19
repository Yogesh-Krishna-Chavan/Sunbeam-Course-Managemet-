import api from "../lib/api";
const unwrap = (request) => request.then(({ data }) => data.data);
export const getDashboard = () => unwrap(api.get("/dashboard"));
export const getMyAssignments = () => unwrap(api.get("/me/assignments"));
export const getMySchedules = () => unwrap(api.get("/me/schedules"));
export const getToday = () => unwrap(api.get("/me/today"));
