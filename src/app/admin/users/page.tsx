import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import UsersWorkspace from "@/components/admin/users/UsersWorkspace";
import type {
  AdminRecord,
  UserRecord,
  DepartmentOption,
  PositionOption,
} from "@/components/admin/users/types";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  const sessionUser = session.user as { id?: string; accountTable?: string };
  if (sessionUser?.accountTable !== "ADMIN") {
    redirect("/admin");
  }

  const [admins, users, departments, positions] = await Promise.all([
    prisma.adminAccount.findMany({
      select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.user.findMany({
      select: {
        id: true,
        ac_cid: true,
        username: true,
        providerId: true,
        ac_pname: true,
        ac_fname: true,
        ac_lname: true,
        fullName: true,
        ac_phone_number: true,
        email: true,
        dep_id: true,
        department: {
          select: { dep_id: true, dep_name: true, dep_phone: true },
        },
        ps_id: true,
        positionRef: { select: { ps_id: true, ps_name: true } },
        position: true,
        hcode: true,
        hnameTh: true,
        authType: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { bookings: true } },
      },
      orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
    }),
    prisma.department.findMany({
      where: { isActive: true },
      select: { dep_id: true, dep_name: true, dep_phone: true },
      orderBy: { dep_name: "asc" },
    }),
    prisma.position.findMany({
      where: { isActive: true },
      select: { ps_id: true, ps_name: true },
      orderBy: { ps_name: "asc" },
    }),
  ]);

  const serializedAdmins: AdminRecord[] = admins.map((a) => ({
    id: a.id,
    username: a.username,
    fullName: a.fullName,
    email: a.email ?? null,
    role: a.role,
    isActive: a.isActive,
    lastLoginAt: a.lastLoginAt ? a.lastLoginAt.toISOString() : null,
    createdAt: a.createdAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
  }));

  const serializedUsers: UserRecord[] = users.map((u) => ({
    id: u.id,
    ac_cid: u.ac_cid ?? null,
    username: u.username ?? null,
    providerId: u.providerId ?? null,
    ac_pname: u.ac_pname ?? null,
    ac_fname: u.ac_fname ?? null,
    ac_lname: u.ac_lname ?? null,
    fullName: u.fullName,
    ac_phone_number: u.ac_phone_number ?? null,
    email: u.email ?? null,
    dep_id: u.dep_id ?? null,
    department: u.department ?? null,
    ps_id: u.ps_id ?? null,
    positionRef: u.positionRef ?? null,
    position: u.position ?? null,
    hcode: u.hcode ?? null,
    hnameTh: u.hnameTh ?? null,
    authType: u.authType as UserRecord["authType"],
    role: u.role,
    isActive: u.isActive,
    createdAt: u.createdAt.toISOString(),
    updatedAt: u.updatedAt.toISOString(),
    _count: { bookings: u._count.bookings },
  }));

  return (
    <UsersWorkspace
      initialAdmins={serializedAdmins}
      initialUsers={serializedUsers}
      departments={departments as DepartmentOption[]}
      positions={positions as PositionOption[]}
      currentAdminId={sessionUser.id || ""}
    />
  );
}
