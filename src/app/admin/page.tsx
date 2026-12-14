import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normalizeRoomImages } from "@/lib/room-storage";
import AdminDashboardWorkspace from "@/components/admin/dashboard/AdminDashboardWorkspace";
import type {
  CalendarBookingItem,
  CalendarRoomItem,
} from "@/components/admin/dashboard/types";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/admin");
  }

  const sessionUser = session.user as {
    name?: string | null;
    accountTable?: string;
  };
  const isAdmin = sessionUser.accountTable === "ADMIN";

  const [rooms, bookings, departments] = await Promise.all([
    prisma.room.findMany({
      select: {
        id: true,
        name: true,
        code: true,
        capacity: true,
        location: true,
        images: true,
        colorTheme: true,
        status: true,
      },
      orderBy: { code: "asc" },
    }),
    prisma.booking.findMany({
      include: {
        room: {
          select: {
            id: true,
            name: true,
            code: true,
            capacity: true,
            location: true,
            images: true,
            colorTheme: true,
            status: true,
          },
        },
        user: {
          select: {
            ac_phone_number: true,
            department: {
              select: { dep_name: true, dep_phone: true },
            },
          },
        },
        equipments: {
          include: {
            equipment: {
              select: { id: true, name: true },
            },
          },
        },
      },
      orderBy: { startTime: "asc" },
    }),
    prisma.department.findMany({
      where: { isActive: true },
      select: { dep_name: true, dep_phone: true },
    }),
  ]);

  const deptPhoneMap = new Map<string, string>();
  for (const d of departments) {
    if (d.dep_name && d.dep_phone) {
      deptPhoneMap.set(d.dep_name.trim(), d.dep_phone.trim());
    }
  }

  const serializedRooms: CalendarRoomItem[] = rooms.map((r) => ({
    id: r.id,
    name: r.name,
    code: r.code,
    capacity: r.capacity,
    location: r.location,
    images: normalizeRoomImages(r.images),
    colorTheme: r.colorTheme,
    status: r.status,
  }));

  const serializedBookings: CalendarBookingItem[] = bookings.map((b) => {
    const resolvedDeptName =
      b.department?.trim() || b.user?.department?.dep_name || null;
    const resolvedInternalPhone =
      b.internalPhone?.trim() ||
      b.user?.department?.dep_phone?.trim() ||
      (resolvedDeptName ? deptPhoneMap.get(resolvedDeptName) || null : null);

    return {
      id: b.id,
      title: b.title,
      description: b.description ?? null,
      startTime: b.startTime.toISOString(),
      endTime: b.endTime.toISOString(),
      attendees: b.attendees,
      status: b.status,
      bookedBy: b.bookedBy,
      department: resolvedDeptName,
      internalPhone: resolvedInternalPhone,
      userPhone:
        b.mobilePhone?.trim() || b.user?.ac_phone_number?.trim() || null,
      roomId: b.roomId,
      room: {
        id: b.room.id,
        name: b.room.name,
        code: b.room.code,
        capacity: b.room.capacity,
        location: b.room.location,
        images: normalizeRoomImages(b.room.images),
        colorTheme: b.room.colorTheme,
        status: b.room.status,
      },
      equipments: b.equipments.map((eq) => ({
        equipment: {
          id: eq.equipment.id,
          name: eq.equipment.name,
        },
        quantity: eq.quantity,
      })),
    };
  });

  return (
    <AdminDashboardWorkspace
      userName={sessionUser.name || "Administrator"}
      isAdmin={isAdmin}
      initialBookings={serializedBookings}
      rooms={serializedRooms}
    />
  );
}
