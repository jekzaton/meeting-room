import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ManageBookingsWorkspace from "@/components/admin/manage-booking/ManageBookingsWorkspace";
import type {
  ManageBookingRecord,
  ManageDepartmentOption,
  ManageEquipmentOption,
  ManageRoomOption,
} from "@/components/admin/manage-booking/types";

export const dynamic = "force-dynamic";

export default async function AdminManageBookingPage() {
  const session = await auth();
  if (!session) {
    redirect("/login?callbackUrl=/meeting-room/admin/manageBooking");
  }

  const isAdmin =
    (session.user as { accountTable?: string })?.accountTable === "ADMIN";
  if (!isAdmin) {
    redirect("/admin");
  }

  const [bookings, rooms, departments, equipments] = await Promise.all([
    prisma.booking.findMany({
      include: {
        room: true,
        equipments: {
          include: {
            equipment: { select: { id: true, name: true, code: true } },
          },
        },
      },
      orderBy: [{ createdAt: "desc" }, { startTime: "desc" }],
    }),
    prisma.room.findMany({
      orderBy: { code: "asc" },
    }),
    prisma.department.findMany({
      where: { isActive: true },
      select: { dep_id: true, dep_name: true, dep_phone: true },
      orderBy: { dep_name: "asc" },
    }),
    prisma.equipment.findMany({
      where: { status: "ACTIVE" },
      select: {
        id: true,
        name: true,
        code: true,
        category: true,
        totalQty: true,
      },
      orderBy: { code: "asc" },
    }),
  ]);

  const serializedBookings: ManageBookingRecord[] = bookings.map((b) => ({
    id: b.id,
    title: b.title,
    description: b.description ?? null,
    startTime: b.startTime.toISOString(),
    endTime: b.endTime.toISOString(),
    attendees: b.attendees,
    status: b.status,
    bookedBy: b.bookedBy,
    department: b.department ?? null,
    internalPhone: b.internalPhone ?? null,
    mobilePhone: b.mobilePhone ?? null,
    roomId: b.roomId,
    room: {
      id: b.room.id,
      name: b.room.name,
      code: b.room.code,
      capacity: b.room.capacity,
      location: b.room.location,
      status: b.room.status,
      colorTheme: b.room.colorTheme,
    },
    equipments: b.equipments.map((eq) => ({
      quantity: eq.quantity,
      equipment: {
        id: eq.equipment.id,
        name: eq.equipment.name,
        code: eq.equipment.code,
      },
    })),
    createdAt: b.createdAt.toISOString(),
  }));

  const serializedRooms: ManageRoomOption[] = rooms.map((r) => ({
    id: r.id,
    name: r.name,
    code: r.code,
    capacity: r.capacity,
    location: r.location,
    status: r.status,
    colorTheme: r.colorTheme,
  }));

  return (
    <ManageBookingsWorkspace
      initialBookings={serializedBookings}
      rooms={serializedRooms}
      departments={departments as ManageDepartmentOption[]}
      equipments={equipments as ManageEquipmentOption[]}
    />
  );
}
