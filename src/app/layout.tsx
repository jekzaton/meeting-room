import type { Metadata } from "next";
import { Prompt } from "next/font/google";
import AuthProvider from "@/components/providers/AuthProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import AppToastProvider from "@/components/providers/AppToastProvider";
import "./globals.css";

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-prompt",
});

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";
const iconPath = `${basePath}/images/logo/logo-icon.svg`;

export const metadata: Metadata = {
  title: "YTH Meeting Room",
  description: "ระบบบริหารจัดการและจองห้องประชุมออนไลน์ โรงพยาบาลยางตลาด",
  icons: {
    icon: [{ url: iconPath, type: "image/svg+xml" }],
    shortcut: iconPath,
    apple: iconPath,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" className={prompt.variable} suppressHydrationWarning>
      <body className="antialiased bg-slate-50 text-slate-900 dark:bg-[#060913] dark:text-slate-100 transition-colors duration-200">
        <ThemeProvider>
          <AuthProvider>
            {children}
            <AppToastProvider />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
