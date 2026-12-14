import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import Sidebar from "@/components/layout/Sidebar";
import Footer from "@/components/layout/Footer";

export default async function BookingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) {
    redirect("/login?callbackUrl=/meeting-room/booking");
  }

  const sessionUser = session.user as {
    name?: string | null;
    accountTable?: string;
  };

  return (
    <div className="min-h-dvh flex bg-slate-50 dark:bg-[#060913] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Persistent Left Sidebar (แสดงครบถ้วนเหมือนหน้า Admin) */}
      <Sidebar
        userName={sessionUser?.name}
        accountTable={sessionUser?.accountTable}
      />

      {/* Main Content Area + Footer */}
      <div className="flex-1 min-w-0 flex flex-col justify-between overflow-x-hidden">
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 lg:pt-7 pb-10">
          {children}
        </main>

        <Footer variant="admin" />
      </div>
    </div>
  );
}
