import api from "../lib/api";

export async function login(credentials) {
  const { data } = await api.post("/auth/login", credentials);
  return data.data;
}

export async function getCurrentUser() {
  const { data } = await api.get("/auth/me");
  return data.data;
}

export function logout() {
  return api.post("/auth/logout");
}
