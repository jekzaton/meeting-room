import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import DepartmentsWorkspace from "@/components/admin/departments/DepartmentsWorkspace";
import type { DepartmentRecord } from "@/components/admin/departments/types";

export const dynamic = "force-dynamic";

export default async function AdminDepartmentsPage() {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  const isAdmin =
    (session.user as { accountTable?: string })?.accountTable === "ADMIN";
  if (!isAdmin) {
    redirect("/admin");
  }

  const departments = await prisma.department.findMany({
    orderBy: [{ updatedAt: "desc" }, { dep_id: "desc" }],
  });

  const serializedDepartments: DepartmentRecord[] = departments.map((d) => ({
    dep_id: d.dep_id,
    dep_name: d.dep_name,
    dep_phone: d.dep_phone ?? null,
    isActive: d.isActive,
    createdAt: d.createdAt.toISOString(),
    updatedAt: d.updatedAt.toISOString(),
  }));

  return <DepartmentsWorkspace initialDepartments={serializedDepartments} />;
}
