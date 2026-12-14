import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { normalizeRoomImages } from "@/lib/room-storage";
import { notifyNewBookingToLineGroup } from "@/lib/line-notify";
import { z } from "zod";
import { getAppBaseUrl } from "@/lib/url";

const VALID_BOOKING_STATUSES = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "CANCELLED",
] as const;

type ValidBookingStatus = (typeof VALID_BOOKING_STATUSES)[number];

const timeSlotSchema = z.object({
  startTime: z.string().min(1, "กรุณาระบุเวลาเริ่มต้น"),
  endTime: z.string().min(1, "กรุณาระบุเวลาสิ้นสุด"),
});

const createBookingSchema = z.object({
  title: z.string().min(2, "กรุณาระบุหัวข้อการประชุมอย่างน้อย 2 ตัวอักษร"),
  description: z.string().optional().nullable(),
  roomId: z.string().min(1, "กรุณาเลือกห้องประชุม"),
  slots: z.array(timeSlotSchema).min(1).optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  attendees: z.coerce
    .number()
    .int()
    .min(1, "จำนวนผู้เข้าร่วมต้องอย่างน้อย 1 คน"),
  bookedBy: z.string().min(2, "กรุณาระบุชื่อผู้จอง"),
  department: z.string().optional().nullable(),
  internalPhone: z
    .string()
    .max(30, "เบอร์โทรภายในยาวเกิน 30 ตัวอักษร")
    .optional()
    .nullable(),
  mobilePhone: z
    .string()
    .max(30, "เบอร์โทรส่วนตัวยาวเกิน 30 ตัวอักษร")
    .optional()
    .nullable(),
  equipmentIds: z.array(z.string()).optional(),
  equipments: z
    .array(
      z.object({
        equipmentId: z.string().min(1),
        quantity: z.coerce.number().int().min(1),
      }),
    )
    .optional(),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const roomId = searchParams.get("roomId");
    const statusParam = searchParams.get("status");

    const validatedStatus =
      statusParam &&
      statusParam !== "ALL" &&
      (VALID_BOOKING_STATUSES as readonly string[]).includes(statusParam)
        ? (statusParam as ValidBookingStatus)
        : undefined;

    const bookings = await prisma.booking.findMany({
      where: {
        ...(roomId && roomId !== "ALL" ? { roomId } : {}),
        ...(validatedStatus ? { status: validatedStatus } : {}),
      },
      include: {
        room: true,
        equipments: {
          include: {
            equipment: { select: { id: true, name: true, code: true } },
          },
        },
      },
      orderBy: [{ startTime: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json(
      bookings.map((b) => ({
        ...b,
        room: {
          ...b.room,
          images: normalizeRoomImages(b.room.images),
        },
      })),
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "ไม่สามารถดึงข้อมูลรายการจองได้",
      },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { error: "กรุณาเข้าสู่ระบบก่อนทำการจองห้องประชุม" },
      { status: 401 },
    );
  }

  try {
    const body = await req.json();
    const parsed = createBookingSchema.parse(body);

    const sessionUser = session.user as {
      id?: string;
      accountTable?: string;
    };
    const isAdmin = sessionUser.accountTable === "ADMIN";
    const userId =
      sessionUser.accountTable === "USER" && sessionUser.id
        ? sessionUser.id
        : null;

    // บังคับระบุเบอร์โทรภายในหน่วยงานเมื่อส่งคำขอจองผ่านหน้าจองห้องประชุม
    if (
      parsed.slots &&
      parsed.slots.length > 0 &&
      !parsed.internalPhone?.trim()
    ) {
      return NextResponse.json(
        { error: "กรุณาระบุเบอร์โทรภายใน (หน่วยงาน)" },
        { status: 400 },
      );
    }

    // รวมช่วงเวลาทั้งหมดที่ต้องการจอง (รองรับทั้งแบบหลายช่วง slots และแบบช่วงเดียว)
    const rawSlots =
      parsed.slots && parsed.slots.length > 0
        ? parsed.slots
        : parsed.startTime && parsed.endTime
          ? [{ startTime: parsed.startTime, endTime: parsed.endTime }]
          : [];

    if (rawSlots.length === 0) {
      return NextResponse.json(
        { error: "กรุณาระบุช่วงวันที่และเวลาที่ต้องการจอง" },
        { status: 400 },
      );
    }

    const parsedIntervals = rawSlots.map((slot, idx) => {
      const start = new Date(slot.startTime);
      const end = new Date(slot.endTime);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        throw new Error(`รูปแบบวันและเวลาในช่วงที่ ${idx + 1} ไม่ถูกต้อง`);
      }
      if (end <= start) {
        throw new Error(
          `เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น (ช่วงที่ ${idx + 1})`,
        );
      }
      return { start, end };
    });

    // ตรวจสอบว่าช่วงเวลาที่ผู้ใช้ส่งมาไม่ทับซ้อนกันเอง
    const sortedIntervals = [...parsedIntervals].sort(
      (a, b) => a.start.getTime() - b.start.getTime(),
    );
    for (let i = 1; i < sortedIntervals.length; i++) {
      if (sortedIntervals[i].start < sortedIntervals[i - 1].end) {
        return NextResponse.json(
          {
            error:
              "ช่วงเวลาที่คุณเลือกซ้อนทับกันเอง กรุณาปรับช่วงเวลาไม่ให้ชนกัน",
          },
          { status: 400 },
        );
      }
    }

    // ตรวจสอบห้องประชุมและความจุ
    const room = await prisma.room.findUnique({
      where: { id: parsed.roomId },
    });
    if (!room) {
      return NextResponse.json(
        { error: "ไม่พบข้อมูลห้องประชุมที่เลือก" },
        { status: 404 },
      );
    }
    if (room.status !== "AVAILABLE") {
      return NextResponse.json(
        {
          error: `ห้องประชุม "${room.name}" ปิดปรับปรุงชั่วคราว ไม่สามารถจองได้`,
        },
        { status: 400 },
      );
    }
    if (parsed.attendees > room.capacity) {
      return NextResponse.json(
        {
          error: `จำนวนผู้เข้าร่วม (${parsed.attendees} คน) เกินความจุสูงสุดของห้อง (${room.capacity} ที่นั่ง)`,
        },
        { status: 400 },
      );
    }

    // รวมจำนวนอุปกรณ์ตาม equipmentId เพื่อป้องกันรายการซ้ำ
    const rawEquipments =
      parsed.equipments && parsed.equipments.length > 0
        ? parsed.equipments
        : parsed.equipmentIds && parsed.equipmentIds.length > 0
          ? parsed.equipmentIds.map((equipmentId) => ({
              equipmentId,
              quantity: 1,
            }))
          : [];

    const mergedEquipmentMap = new Map<string, number>();
    for (const item of rawEquipments) {
      mergedEquipmentMap.set(
        item.equipmentId,
        (mergedEquipmentMap.get(item.equipmentId) || 0) + item.quantity,
      );
    }
    const normalizedEquipments = Array.from(mergedEquipmentMap.entries()).map(
      ([equipmentId, quantity]) => ({ equipmentId, quantity }),
    );

    // ตรวจสอบความพร้อมและจำนวนคงเหลือของอุปกรณ์โสตฯ ที่ขอเบิก
    if (normalizedEquipments.length > 0) {
      const dbEquipments = await prisma.equipment.findMany({
        where: {
          id: { in: normalizedEquipments.map((e) => e.equipmentId) },
        },
      });
      const eqMap = new Map(dbEquipments.map((e) => [e.id, e]));

      for (const reqEq of normalizedEquipments) {
        const found = eqMap.get(reqEq.equipmentId);
        if (!found) {
          return NextResponse.json(
            { error: "ไม่พบข้อมูลอุปกรณ์โสตฯ ที่เลือกในระบบ" },
            { status: 404 },
          );
        }
        if (found.status !== "ACTIVE") {
          return NextResponse.json(
            {
              error: `อุปกรณ์ "${found.name}" ปิดใช้งานชั่วคราว ไม่สามารถเบิกได้`,
            },
            { status: 400 },
          );
        }
        if (reqEq.quantity > found.totalQty) {
          return NextResponse.json(
            {
              error: `จำนวน "${found.name}" ที่ขอเบิก (${reqEq.quantity} ชิ้น) เกินจำนวนที่มีในระบบ (${found.totalQty} ชิ้น)`,
            },
            { status: 400 },
          );
        }
      }
    }

    // บันทึกการจองทั้งหมดใน Transaction เดียว พร้อมตรวจสอบการจองชนระดับนาที
    const createdRecords = await prisma.$transaction(async (tx) => {
      for (const interval of sortedIntervals) {
        const conflict = await tx.booking.findFirst({
          where: {
            roomId: parsed.roomId,
            status: { in: ["PENDING", "APPROVED"] },
            startTime: { lt: interval.end },
            endTime: { gt: interval.start },
          },
        });

        if (conflict) {
          const timeLabel = `${interval.start.toLocaleDateString("th-TH", {
            day: "numeric",
            month: "short",
          })} เวลา ${interval.start.toLocaleTimeString("th-TH", {
            hour: "2-digit",
            minute: "2-digit",
          })}–${interval.end.toLocaleTimeString("th-TH", {
            hour: "2-digit",
            minute: "2-digit",
          })} น.`;
          throw new Error(
            `ห้อง "${room.name}" มีผู้จองแล้วในช่วง ${timeLabel} (${conflict.title})`,
          );
        }
      }

      const results = [];
      for (const interval of sortedIntervals) {
        const created = await tx.booking.create({
          data: {
            title: parsed.title.trim(),
            description: parsed.description?.trim() || null,
            startTime: interval.start,
            endTime: interval.end,
            attendees: parsed.attendees,
            status: isAdmin ? "APPROVED" : "PENDING",
            bookedBy: parsed.bookedBy.trim(),
            department: parsed.department?.trim() || null,
            internalPhone: parsed.internalPhone?.trim() || null,
            mobilePhone: parsed.mobilePhone?.trim() || null,
            roomId: parsed.roomId,
            userId,
            ...(normalizedEquipments.length > 0
              ? {
                  equipments: {
                    create: normalizedEquipments.map((eq) => ({
                      equipmentId: eq.equipmentId,
                      quantity: eq.quantity,
                    })),
                  },
                }
              : {}),
          },
          include: {
            room: true,
            equipments: {
              include: {
                equipment: { select: { id: true, name: true, code: true } },
              },
            },
          },
        });

        results.push({
          ...created,
          room: {
            ...created.room,
            images: normalizeRoomImages(created.room.images),
          },
        });
      }

      return results;
    });

    // ส่งแจ้งเตือนรายการจองใหม่เข้ากลุ่ม LINE อัตโนมัติพร้อมลิงก์ตรงไปยัง /admin/manageBooking
    try {
      const appBaseUrl = getAppBaseUrl(req);
      await notifyNewBookingToLineGroup(
        createdRecords.map((rec) => ({
          bookingId: rec.id,
          title: rec.title,
          roomCode: rec.room.code,
          roomName: rec.room.name,
          roomLocation: rec.room.location,
          startTime: rec.startTime,
          endTime: rec.endTime,
          attendees: rec.attendees,
          bookedBy: rec.bookedBy,
          department: rec.department,
          internalPhone: rec.internalPhone,
          mobilePhone: rec.mobilePhone,
          description: rec.description,
          status: rec.status,
          equipments: rec.equipments.map((eq) => ({
            name: eq.equipment.name,
            quantity: eq.quantity,
          })),
        })),
        appBaseUrl,
      );
    } catch (lineErr) {
      console.error("[LINE_NOTIFY_NEW_BOOKING_ERROR]", lineErr);
    }

    return NextResponse.json(
      createdRecords.length === 1
        ? createdRecords[0]
        : { items: createdRecords, count: createdRecords.length },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "ข้อมูลการจองไม่ถูกต้อง" },
        { status: 400 },
      );
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return NextResponse.json(
          { error: "พบข้อมูลซ้ำซ้อนในรายการที่ส่งมา กรุณาตรวจสอบอีกครั้ง" },
          { status: 409 },
        );
      }
      if (error.code === "P2003" || error.code === "P2025") {
        return NextResponse.json(
          {
            error:
              "ข้อมูลอ้างอิงห้องประชุมหรืออุปกรณ์ไม่ถูกต้อง กรุณารีเฟรชหน้าจอ",
          },
          { status: 400 },
        );
      }
    }
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "ไม่สามารถสร้างรายการจองห้องประชุมได้",
      },
      { status: 400 },
    );
  }
}
