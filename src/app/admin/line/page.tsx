import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOrCreateLineConfig } from "@/lib/line-notify";
import LineNotifyWorkspace from "@/components/admin/line/LineNotifyWorkspace";
import type {
  LineNotifyConfigRecord,
  LineSampleBookingOption,
} from "@/components/admin/line/types";

export const dynamic = "force-dynamic";

export default async function AdminLineNotifyPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/admin/line");
  }

  const isAdmin =
    (session.user as { accountTable?: string }).accountTable === "ADMIN";
  if (!isAdmin) {
    redirect("/admin");
  }

  const [config, recentBookings, rooms] = await Promise.all([
    getOrCreateLineConfig(),
    prisma.booking.findMany({
      where: { status: { in: ["PENDING", "APPROVED"] } },
      include: {
        room: { select: { code: true, name: true } },
        equipments: {
          include: {
            equipment: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.room.findMany({
      select: { id: true, code: true, name: true },
      orderBy: { code: "asc" },
    }),
  ]);

  const serializedConfig: LineNotifyConfigRecord = {
    id: config.id,
    name: config.name,
    endpointUrl: config.endpointUrl,
    clientKey: config.clientKey,
    secretKey: config.secretKey,
    isEnabled: config.isEnabled,
    notifyOnNewBooking: config.notifyOnNewBooking,
    notifyOnApproved: config.notifyOnApproved,
    lastTestedAt: config.lastTestedAt
      ? config.lastTestedAt.toISOString()
      : null,
    lastTestStatus: config.lastTestStatus ?? null,
    lastTestMessage: config.lastTestMessage ?? null,
  };

  const serializedBookings: LineSampleBookingOption[] = recentBookings.map(
    (b) => ({
      id: b.id,
      title: b.title,
      roomCode: b.room.code,
      roomName: b.room.name,
      startTime: b.startTime.toISOString(),
      endTime: b.endTime.toISOString(),
      attendees: b.attendees,
      bookedBy: b.bookedBy,
      department: b.department ?? null,
      internalPhone: b.internalPhone ?? null,
      mobilePhone: b.mobilePhone ?? null,
      description: b.description ?? null,
      status: b.status === "APPROVED" ? "APPROVED" : "PENDING",
      equipments: b.equipments.map((eq) => ({
        name: eq.equipment.name,
        quantity: eq.quantity,
      })),
    }),
  );

  return (
    <LineNotifyWorkspace
      initialConfig={serializedConfig}
      recentBookings={serializedBookings}
      rooms={rooms}
    />
  );
}
