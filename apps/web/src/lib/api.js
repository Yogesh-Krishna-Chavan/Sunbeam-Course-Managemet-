import axios from "axios";
import { clearSession, getAccessToken } from "./session";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if ([401, 403].includes(error.response?.status)) {
      clearSession();
      // Routes listen for this event so an expired/forbidden session immediately
      // returns the user to sign-in instead of leaving a stale protected page open.
      window.dispatchEvent(new Event("sunbeam:session-expired"));
    }
    return Promise.reject(error);
  },
);

export default api;
