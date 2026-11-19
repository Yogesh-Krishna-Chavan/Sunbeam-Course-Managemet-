import api from "../lib/api";

export async function getCourses(params = {}) {
  const { data } = await api.get("/courses", { params });
  return data;
}
export async function getCourse(courseId) { const { data } = await api.get(`/courses/${courseId}`); return data.data; }
export async function createCourse(payload) { const { data } = await api.post("/courses", payload); return data.data; }
export async function updateCourse(courseId, payload) { const { data } = await api.patch(`/courses/${courseId}`, payload); return data.data; }
export function deleteCourse(courseId) { return api.delete(`/courses/${courseId}`); }
export async function getModules(courseId) { const { data } = await api.get(`/courses/${courseId}/modules`); return data.data; }
export async function getModule(moduleId) { const { data } = await api.get(`/modules/${moduleId}`); return data.data; }
export async function createModule(courseId, payload) { const { data } = await api.post(`/courses/${courseId}/modules`, payload); return data.data; }
export async function updateModule(moduleId, payload) { const { data } = await api.patch(`/modules/${moduleId}`, payload); return data.data; }
export function deleteModule(moduleId) { return api.delete(`/modules/${moduleId}`); }
