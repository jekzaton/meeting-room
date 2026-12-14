import axios, { AxiosError } from "axios";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";

export const apiClient = axios.create({
  baseURL: `${basePath}/api`,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
  timeout: 15000,
});

// Request Interceptor: ป้องกัน Browser Cache สำหรับ GET
apiClient.interceptors.request.use((config) => {
  if (config.method?.toLowerCase() === "get") {
    config.headers["Cache-Control"] = "no-cache";
  }
  return config;
});

// Response Interceptor: ดึงข้อความ Error ภาษาไทยจาก Backend และแจ้งเตือนกรณี 401
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ error?: string; message?: string }>) => {
    const status = error.response?.status;

    if (typeof window !== "undefined" && status === 401) {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      (error.code === "ECONNABORTED"
        ? "การเชื่อมต่อเซิร์ฟเวอร์หมดเวลา กรุณาลองใหม่อีกครั้ง"
        : error.message) ||
      "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์";

    return Promise.reject(new Error(message));
  },
);
