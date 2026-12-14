"use client";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTheme } from "@/components/providers/ThemeProvider";

export default function AppToastProvider() {
  const { theme } = useTheme();

  return (
    <ToastContainer
      position="top-right"
      autoClose={3500}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      limit={3}
      icon={false}
      closeButton={false}
      theme={theme === "dark" ? "dark" : "light"}
      style={{
        zIndex: 9999,
        width: "min(92vw, 410px)",
        top: "1.25rem",
        right: "1.25rem",
      }}
      toastClassName={(context) =>
        `${context?.defaultClassName || ""} !p-0 !mb-3 !min-h-0 !rounded-2xl !border !backdrop-blur-xl !shadow-[0_18px_45px_-12px_rgba(15,23,42,0.22)] dark:!shadow-[0_22px_50px_-12px_rgba(0,0,0,0.7)] !font-sans !overflow-hidden`
      }
    />
  );
}
