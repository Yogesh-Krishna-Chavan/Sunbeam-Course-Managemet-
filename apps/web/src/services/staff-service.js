import api from "../lib/api";

// This service is the only place staff pages make HTTP requests.
export async function getStaff({ page = 1, pageSize = 10, search, isActive } = {}) {
  const { data } = await api.get("/staff", {
    params: {
      page,
      pageSize,
      ...(search ? { search } : {}),
      ...(isActive === "" || isActive === undefined ? {} : { isActive }),
    },
  });
  return data;
}

export async function getStaffById(staffId) {
  const { data } = await api.get(`/staff/${staffId}`);
  return data.data;
}

export async function createStaff(payload) {
  const { data } = await api.post("/staff", payload);
  return data.data;
}

export async function updateStaff(staffId, payload) {
  const { data } = await api.patch(`/staff/${staffId}`, payload);
  return data.data;
}

export function deleteStaff(staffId) {
  return api.delete(`/staff/${staffId}`);
}
