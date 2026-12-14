import { Suspense } from "react";
import LoginBrandPanel from "@/components/auth/LoginBrandPanel";
import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-gradient-to-br from-[#060913] via-[#131836] to-[#081226] relative overflow-hidden">
      {/* Ambient Multi-Stop Gradient Orbs */}
      <div className="pointer-events-none absolute -top-36 -left-36 w-[540px] h-[540px] rounded-full bg-gradient-to-tr from-indigo-600/30 via-violet-600/20 to-transparent blur-3xl" />
      <div className="pointer-events-none absolute -bottom-36 -right-36 w-[540px] h-[540px] rounded-full bg-gradient-to-bl from-cyan-500/25 via-teal-500/15 to-transparent blur-3xl" />

      <div className="w-full max-w-4xl rounded-[2rem] bg-white/95 backdrop-blur-2xl shadow-[0_32px_80px_-20px_rgba(0,0,0,0.75)] ring-1 ring-white/25 overflow-hidden relative z-10 grid grid-cols-1 lg:grid-cols-12">
        <LoginBrandPanel />
        <Suspense
          fallback={
            <div className="lg:col-span-7 p-10 flex items-center justify-center text-sm text-slate-400">
              กำลังโหลดฟอร์มเข้าสู่ระบบ...
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
