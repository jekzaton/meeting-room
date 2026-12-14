import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normalizeRoomImages } from "@/lib/room-storage";
import PublicBookingWorkspace from "@/components/booking/PublicBookingWorkspace";
import type {
  BookingRoomItem,
  ExistingBookingSlot,
  DepartmentSelectItem,
  EquipmentSelectItem,
} from "@/components/booking/types";

export const dynamic = "force-dynamic";

export default async function AdminBookingPage() {
  const session = await auth();
  if (!session) {
    redirect("/login?callbackUrl=/meeting-room/admin/booking");
  }

  const sessionUser = session.user as {
    id?: string;
    name?: string | null;
    accountTable?: string;
  };
  const isAdmin = sessionUser?.accountTable === "ADMIN";
  const currentUserId =
    sessionUser?.accountTable === "USER" && sessionUser.id
      ? sessionUser.id
      : null;

  const [rooms, bookings, departments, equipments, userProfile] =
    await Promise.all([
      prisma.room.findMany({
        orderBy: { code: "asc" },
      }),
      prisma.booking.findMany({
        where: {
          status: { in: ["PENDING", "APPROVED", "REJECTED", "CANCELLED"] },
        },
        include: {
          room: {
            select: { id: true, name: true, code: true, colorTheme: true },
          },
        },
        orderBy: { startTime: "desc" },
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
        orderBy: { name: "asc" },
      }),
      currentUserId
        ? prisma.user.findUnique({
            where: { id: currentUserId },
            include: {
              department: { select: { dep_name: true } },
            },
          })
        : Promise.resolve(null),
    ]);

  const serializedRooms: BookingRoomItem[] = rooms.map((r) => ({
    id: r.id,
    name: r.name,
    code: r.code,
    capacity: r.capacity,
    location: r.location,
    description: r.description ?? null,
    images: normalizeRoomImages(r.images),
    colorTheme: r.colorTheme,
    status: r.status,
  }));

  const serializedBookings: ExistingBookingSlot[] = bookings.map((b) => ({
    id: b.id,
    title: b.title,
    startTime: b.startTime.toISOString(),
    endTime: b.endTime.toISOString(),
    status: b.status,
    bookedBy: b.bookedBy,
    department: b.department ?? null,
    roomId: b.roomId,
    userId: b.userId ?? null,
    room: b.room,
  }));

  const defaultBookedBy = userProfile?.fullName || sessionUser?.name || "";
  const defaultDepartment =
    userProfile?.department?.dep_name || userProfile?.hnameTh || "";
  const defaultInternalPhone =
    departments.find((d) => d.dep_name === defaultDepartment)?.dep_phone || "";
  const defaultMobilePhone = userProfile?.ac_phone_number || "";

  return (
    <PublicBookingWorkspace
      rooms={serializedRooms}
      initialBookings={serializedBookings}
      departments={departments as DepartmentSelectItem[]}
      equipments={equipments as EquipmentSelectItem[]}
      defaultBookedBy={defaultBookedBy}
      defaultDepartment={defaultDepartment}
      defaultInternalPhone={defaultInternalPhone}
      defaultMobilePhone={defaultMobilePhone}
      currentUserId={currentUserId}
      isAdmin={isAdmin}
    />
  );
}
