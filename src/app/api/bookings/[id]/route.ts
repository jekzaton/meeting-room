import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { normalizeRoomImages } from "@/lib/room-storage";
import { z } from "zod";

const updateBookingSchema = z.object({
  title: z
    .string()
    .min(2, "กรุณาระบุหัวข้อการประชุมอย่างน้อย 2 ตัวอักษร")
    .optional(),
  description: z.string().optional().nullable(),
  roomId: z.string().min(1).optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  attendees: z.coerce.number().int().min(1).optional(),
  bookedBy: z.string().min(2, "กรุณาระบุชื่อผู้จอง").optional(),
  department: z.string().optional().nullable(),
  internalPhone: z.string().max(30).optional().nullable(),
  mobilePhone: z.string().max(30).optional().nullable(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "CANCELLED"]).optional(),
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

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json(
      { error: "กรุณาเข้าสู่ระบบก่อนทำรายการ" },
      { status: 401 },
    );
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateBookingSchema.parse(body);

    const existing = await prisma.booking.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "ไม่พบรายการจองที่ต้องการแก้ไข" },
        { status: 404 },
      );
    }

    const nextRoomId = parsed.roomId ?? existing.roomId;
    const nextStart = parsed.startTime
      ? new Date(parsed.startTime)
      : existing.startTime;
    const nextEnd = parsed.endTime
      ? new Date(parsed.endTime)
      : existing.endTime;
    const nextStatus = parsed.status ?? existing.status;
    const nextAttendees = parsed.attendees ?? existing.attendees;

    if (Number.isNaN(nextStart.getTime()) || Number.isNaN(nextEnd.getTime())) {
      return NextResponse.json(
        { error: "รูปแบบวันและเวลาไม่ถูกต้อง" },
        { status: 400 },
      );
    }

    if (nextStart >= nextEnd) {
      return NextResponse.json(
        { error: "เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น" },
        { status: 400 },
      );
    }

    // ตรวจสอบห้องประชุมและความจุเมื่อมีการแก้ไขรายละเอียด
    const targetRoom = await prisma.room.findUnique({
      where: { id: nextRoomId },
    });
    if (!targetRoom) {
      return NextResponse.json(
        { error: "ไม่พบข้อมูลห้องประชุมที่เลือก" },
        { status: 404 },
      );
    }
    if (
      (parsed.roomId !== undefined || parsed.attendees !== undefined) &&
      nextAttendees > targetRoom.capacity
    ) {
      return NextResponse.json(
        {
          error: `จำนวนผู้เข้าร่วม (${nextAttendees} คน) เกินความจุสูงสุดของห้อง "${targetRoom.name}" (${targetRoom.capacity} ที่นั่ง)`,
        },
        { status: 400 },
      );
    }

    // เตรียมรายการอุปกรณ์ใหม่ (ถ้ามีการส่งมาแก้ไข)
    const hasEquipmentUpdate =
      parsed.equipments !== undefined || parsed.equipmentIds !== undefined;
    const normalizedEquipments =
      parsed.equipments !== undefined
        ? parsed.equipments
        : parsed.equipmentIds !== undefined
          ? parsed.equipmentIds.map((equipmentId) => ({
              equipmentId,
              quantity: 1,
            }))
          : [];

    const updated = await prisma.$transaction(async (tx) => {
      // ตรวจสอบเวลาชนกันในห้องเดียวกัน (เฉพาะสถานะ PENDING หรือ APPROVED)
      if (nextStatus === "PENDING" || nextStatus === "APPROVED") {
        const conflict = await tx.booking.findFirst({
          where: {
            id: { not: id },
            roomId: nextRoomId,
            status: { in: ["PENDING", "APPROVED"] },
            startTime: { lt: nextEnd },
            endTime: { gt: nextStart },
          },
        });

        if (conflict) {
          const timeLabel = `${nextStart.toLocaleDateString("th-TH", {
            day: "numeric",
            month: "short",
          })} เวลา ${nextStart.toLocaleTimeString("th-TH", {
            hour: "2-digit",
            minute: "2-digit",
          })}–${nextEnd.toLocaleTimeString("th-TH", {
            hour: "2-digit",
            minute: "2-digit",
          })} น.`;
          throw new Error(
            `ช่วงเวลา ${timeLabel} ซ้อนทับกับรายการ "${conflict.title}" ในห้อง "${targetRoom.name}"`,
          );
        }
      }

      if (hasEquipmentUpdate) {
        await tx.bookingEquipment.deleteMany({ where: { bookingId: id } });
      }

      const record = await tx.booking.update({
        where: { id },
        data: {
          ...(parsed.title !== undefined ? { title: parsed.title.trim() } : {}),
          ...(parsed.description !== undefined
            ? { description: parsed.description?.trim() || null }
            : {}),
          ...(parsed.roomId !== undefined ? { roomId: parsed.roomId } : {}),
          ...(parsed.startTime !== undefined ? { startTime: nextStart } : {}),
          ...(parsed.endTime !== undefined ? { endTime: nextEnd } : {}),
          ...(parsed.attendees !== undefined
            ? { attendees: parsed.attendees }
            : {}),
          ...(parsed.bookedBy !== undefined
            ? { bookedBy: parsed.bookedBy.trim() }
            : {}),
          ...(parsed.department !== undefined
            ? { department: parsed.department?.trim() || null }
            : {}),
          ...(parsed.internalPhone !== undefined
            ? { internalPhone: parsed.internalPhone?.trim() || null }
            : {}),
          ...(parsed.mobilePhone !== undefined
            ? { mobilePhone: parsed.mobilePhone?.trim() || null }
            : {}),
          ...(parsed.status !== undefined ? { status: parsed.status } : {}),
          ...(hasEquipmentUpdate && normalizedEquipments.length > 0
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

      return {
        ...record,
        room: {
          ...record.room,
          images: normalizeRoomImages(record.room.images),
        },
      };
    });

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" },
        { status: 400 },
      );
    }
    const message =
      error instanceof Error ? error.message : "ไม่สามารถอัปเดตรายการจองได้";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json(
      { error: "กรุณาเข้าสู่ระบบก่อนทำรายการ" },
      { status: 401 },
    );
  }

  try {
    const { id } = await context.params;
    await prisma.booking.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "ไม่สามารถลบรายการจองได้ หรือรายการถูกลบไปแล้ว" },
      { status: 400 },
    );
  }
}
