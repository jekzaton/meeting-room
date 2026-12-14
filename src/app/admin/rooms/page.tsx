import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normalizeRoomImages } from "@/lib/room-storage";
import RoomsWorkspace from "@/components/admin/rooms/RoomsWorkspace";
import type { RoomRecord } from "@/components/admin/rooms/types";

export const dynamic = "force-dynamic";

export default async function AdminRoomsPage() {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  const isAdmin =
    (session.user as { accountTable?: string })?.accountTable === "ADMIN";
  if (!isAdmin) {
    redirect("/admin");
  }

  const rooms = await prisma.room.findMany({
    include: {
      _count: {
        select: { bookings: true },
      },
    },
    orderBy: { code: "asc" },
  });

  const serializedRooms: RoomRecord[] = rooms.map((r) => ({
    id: r.id,
    name: r.name,
    code: r.code,
    capacity: r.capacity,
    location: r.location,
    description: r.description ?? null,
    images: normalizeRoomImages(r.images),
    colorTheme: r.colorTheme,
    status: r.status as RoomRecord["status"],
    _count: {
      bookings: r._count.bookings,
    },
  }));

  return <RoomsWorkspace initialRooms={serializedRooms} />;
}
