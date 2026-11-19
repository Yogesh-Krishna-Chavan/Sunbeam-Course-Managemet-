import api from "../lib/api";

const unwrap = (request) => request.then(({ data }) => data.data);
export const getAssignments = (params) => unwrap(api.get("/assignments", { params }));
export const createAssignment = (payload) => unwrap(api.post("/assignments", payload));
export const updateAssignment = (id, payload) => unwrap(api.patch(`/assignments/${id}`, payload));
export const deleteAssignment = (id) => api.delete(`/assignments/${id}`);
export const getSchedules = (params) => unwrap(api.get("/schedules", { params }));
export const createSchedule = (payload) => unwrap(api.post("/schedules", payload));
export const updateSchedule = (id, payload) => unwrap(api.patch(`/schedules/${id}`, payload));
export const cancelSchedule = (id) => api.delete(`/schedules/${id}`);
