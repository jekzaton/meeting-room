import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import PublicNavbar from "@/components/public/PublicNavbar";
import PublicCalendarWorkspace from "@/components/public/PublicCalendarWorkspace";
import Footer from "@/components/layout/Footer";
import type {
  CalendarBookingItem,
  CalendarRoomItem,
} from "@/components/admin/dashboard/types";
import { normalizeRoomImages } from "@/lib/room-storage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await auth();

  const [rooms, approvedBookings, departments] = await Promise.all([
    prisma.room.findMany({
      orderBy: { code: "asc" },
    }),
    prisma.booking.findMany({
      where: { status: "APPROVED" },
      include: {
        room: true,
        user: {
          select: {
            department: { select: { dep_name: true, dep_phone: true } },
          },
        },
        equipments: {
          include: {
            equipment: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { startTime: "asc" },
    }),
    prisma.department.findMany({
      select: { dep_name: true, dep_phone: true },
    }),
  ]);

  const deptPhoneRecord: Record<string, string> = {};
  departments.forEach((d) => {
    if (d.dep_name && d.dep_phone) {
      deptPhoneRecord[d.dep_name.trim()] = d.dep_phone.trim();
    }
  });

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

  const serializedBookings: CalendarBookingItem[] = approvedBookings.map(
    (b) => {
      const resolvedDeptName =
        b.department?.trim() || b.user?.department?.dep_name || null;
      const resolvedInternalPhone =
        b.internalPhone ||
        b.user?.department?.dep_phone ||
        (resolvedDeptName ? deptPhoneRecord[resolvedDeptName] || null : null);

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
        userPhone: null, // หน้าสาธารณะไม่เปิดเผยเบอร์ส่วนตัว แสดงเฉพาะเบอร์ภายในหน่วยงาน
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
    },
  );

  const todayThaiLabel = `วัน${new Date().toLocaleDateString("th-TH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })}`;

  return (
    <div className="min-h-dvh flex flex-col bg-gradient-to-br from-slate-50 via-indigo-50/40 to-cyan-50/50 dark:from-[#060913] dark:via-[#0B1022] dark:to-[#060913] text-slate-900 dark:text-slate-100 relative overflow-x-hidden transition-colors duration-200">
      {/* Ambient Background Glow */}
      <div className="pointer-events-none absolute top-0 left-1/4 w-96 h-96 bg-indigo-400/10 dark:bg-indigo-500/10 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute top-24 right-1/4 w-96 h-96 bg-cyan-400/10 dark:bg-cyan-500/10 rounded-full blur-3xl" />

      {/* Top Navigation Bar */}
      <PublicNavbar
        isLoggedIn={Boolean(session)}
        todayThaiLabel={todayThaiLabel}
      />

      {/* Main Content: ปฏิทินการจองห้องประชุมสาธารณะ */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 relative z-10">
        <PublicCalendarWorkspace
          initialBookings={serializedBookings}
          rooms={serializedRooms}
          deptPhoneRecord={deptPhoneRecord}
          isLoggedIn={Boolean(session)}
        />
      </main>

      {/* Footer (รองรับ Dark Mode) */}
      <Footer />
    </div>
  );
}
