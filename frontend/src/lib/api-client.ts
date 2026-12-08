import axios, { AxiosError, type AxiosRequestConfig } from "axios";

export const api = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
  timeout: 20000,
  headers: { "Content-Type": "application/json" },
});

type RetryConfig = AxiosRequestConfig & { _retry?: boolean };

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined;
    const status = error.response?.status;
    const url = original?.url || "";

    if (status === 401 && original && !original._retry && !url.includes("/auth/login") && !url.includes("/auth/refresh")) {
      original._retry = true;
      try {
        await axios.post("/api/v1/auth/refresh", {}, { withCredentials: true });
        return api(original);
      } catch (refreshError) {
        if (typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) {
          window.location.href = new URL("/admin/login", window.location.origin).toString();
        }
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === "string") return detail;
    const errors = error.response?.data?.errors;
    if (Array.isArray(errors) && errors.length) {
      return errors.map((e: { field?: string; message?: string }) => e.message || e.field).join(", ");
    }
    if (error.code === "ERR_NETWORK") return "Unable to reach the server. Please check your connection.";
    if (error.response?.status === 429) return "Too many attempts. Please wait a moment and try again.";
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
