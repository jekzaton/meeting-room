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

export const metadata: Metadata = {
<<<<<<< HEAD
  title: "YTH Meeting Room",
=======
  title: "Smart Meeting Room | ระบบจองห้องประชุม โรงพยาบาลยางตลาด",
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
  description: "ระบบบริหารจัดการและจองห้องประชุมออนไลน์ โรงพยาบาลยางตลาด",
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
