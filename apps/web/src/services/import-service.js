import api from "../lib/api";
const unwrap = (request) => request.then(({ data }) => data.data);
export function uploadScheduleFile(file) {
  const form = new FormData(); form.append("file", file);
  return unwrap(api.post("/schedule-imports", form, { headers: { "Content-Type": "multipart/form-data" } }));
}
export const getScheduleImport = (id) => unwrap(api.get(`/schedule-imports/${id}`));
export const validateScheduleImport = (id) => unwrap(api.post(`/schedule-imports/${id}/validate`));
export const commitScheduleImport = (id) => unwrap(api.post(`/schedule-imports/${id}/commit`));
