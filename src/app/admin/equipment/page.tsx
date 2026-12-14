import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import EquipmentWorkspace from "@/components/admin/equipment/EquipmentWorkspace";
import type { EquipmentRecord } from "@/components/admin/equipment/types";

export const dynamic = "force-dynamic";

export default async function AdminEquipmentPage() {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  const equipments = await prisma.equipment.findMany({
    include: {
      _count: {
        select: { bookings: true },
      },
    },
    orderBy: { code: "asc" },
  });

  const serializedEquipments: EquipmentRecord[] = equipments.map((eq) => ({
    id: eq.id,
    name: eq.name,
    code: eq.code,
    category: eq.category,
    totalQty: eq.totalQty,
    status: (eq.status === "ACTIVE"
      ? "ACTIVE"
      : "MAINTENANCE") as EquipmentRecord["status"],
    _count: {
      bookings: eq._count.bookings,
    },
  }));

  return <EquipmentWorkspace initialEquipments={serializedEquipments} />;
}
