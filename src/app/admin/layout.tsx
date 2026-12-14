import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import Sidebar from "@/components/layout/Sidebar";
import Footer from "@/components/layout/Footer";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  const accountTable = (session.user as { accountTable?: string })
    ?.accountTable;

  return (
    <div className="min-h-dvh flex bg-gradient-to-br from-[#F4F6FB] via-[#F8FAFC] to-[#EEF2FF]/60 dark:from-[#060913] dark:via-[#0B1120] dark:to-[#0F172A] text-slate-800 dark:text-slate-100 transition-colors duration-200">
      <Sidebar userName={session.user?.name} accountTable={accountTable} />

      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pt-16 lg:pt-8">
          {children}
        </main>
        <Footer variant="admin" />
      </div>
    </div>
  );
}
