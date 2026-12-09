import axios from "axios";
import { clearSession, getStoredToken } from "../utils/authStorage";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthRoute =
      window.location.pathname === "/login" ||
      window.location.pathname === "/register";

    if (status === 401 && !isAuthRoute) {
      clearSession();
      window.location.href = "/login?expired=1";
    }
    return Promise.reject(error);
  }
);

export default api;