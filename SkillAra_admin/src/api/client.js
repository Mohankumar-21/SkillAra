import axios from "axios";
import { getApiErrorMessage } from "../utils/errorMessages.js";
import { clearAccessToken, getAccessToken, setAccessToken } from "../lib/accessTokenMemory.js";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

let refreshPromise = null;

export async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = api
      .post("/api/superadmin/auth/refresh")
      .then((res) => {
        const data = res.data?.data ?? res.data;
        if (data?.accessToken) setAccessToken(data.accessToken);
        return data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !original.url?.includes("/api/superadmin/auth/refresh") &&
      !original.url?.includes("/api/superadmin/auth/login") &&
      !original.url?.includes("/api/superadmin/auth/verify-mfa") &&
      !original.url?.includes("/api/superadmin/auth/logout")
    ) {
      original._retry = true;
      try {
        const data = await refreshAccessToken();
        if (data?.accessToken) {
          original.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(original);
        }
      } catch {
        clearAccessToken();
      }
    }
    return Promise.reject(error);
  }
);

export function getData(res) {
  return res.data?.data ?? res.data;
}

export function getErrorMessage(err) {
  return getApiErrorMessage(err);
}

export { setAccessToken, clearAccessToken, getAccessToken };

export default api;
