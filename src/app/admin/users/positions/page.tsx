import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PositionsWorkspace from "@/components/admin/positions/PositionsWorkspace";
import type { PositionRecord } from "@/components/admin/positions/types";

export const dynamic = "force-dynamic";

export default async function AdminPositionsPage() {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  const isAdmin =
    (session.user as { accountTable?: string })?.accountTable === "ADMIN";
  if (!isAdmin) {
    redirect("/admin");
  }

  const positions = await prisma.position.findMany({
    orderBy: [{ updatedAt: "desc" }, { ps_id: "desc" }],
  });

  const serializedPositions: PositionRecord[] = positions.map((p) => ({
    ps_id: p.ps_id,
    ps_name: p.ps_name,
    isActive: p.isActive,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }));

  return <PositionsWorkspace initialPositions={serializedPositions} />;
}
