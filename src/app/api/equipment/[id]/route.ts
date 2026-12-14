import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

const updateEquipmentSchema = z.object({
  name: z.string().min(2, "กรุณาระบุชื่ออุปกรณ์").optional(),
  code: z.string().min(2, "กรุณาระบุรหัสอุปกรณ์").optional(),
  category: z.string().min(1, "กรุณาระบุหมวดหมู่").optional(),
  totalQty: z.coerce.number().int().min(1).optional(),
  status: z.enum(["ACTIVE", "MAINTENANCE"]).optional(),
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
    const parsed = updateEquipmentSchema.parse(body);

    const updated = await prisma.equipment.update({
      where: { id },
      data: {
        ...(parsed.name !== undefined ? { name: parsed.name.trim() } : {}),
        ...(parsed.code !== undefined
          ? { code: parsed.code.trim().toUpperCase() }
          : {}),
        ...(parsed.category !== undefined
          ? { category: parsed.category.trim() }
          : {}),
        ...(parsed.totalQty !== undefined ? { totalQty: parsed.totalQty } : {}),
        ...(parsed.status !== undefined ? { status: parsed.status } : {}),
      },
      include: {
        _count: {
          select: { bookings: true },
        },
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" },
        { status: 400 },
      );
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return NextResponse.json(
          { error: "รหัสอุปกรณ์ซ้ำกับรายการที่มีอยู่ในระบบ" },
          { status: 409 },
        );
      }
      if (error.code === "P2025") {
        return NextResponse.json(
          { error: "ไม่พบข้อมูลอุปกรณ์ที่ต้องการแก้ไข" },
          { status: 404 },
        );
      }
    }
    return NextResponse.json(
      { error: "ไม่สามารถอัปเดตข้อมูลอุปกรณ์ได้" },
      { status: 400 },
    );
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
    await prisma.equipment.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return NextResponse.json(
        {
          error:
            "ไม่สามารถลบอุปกรณ์นี้ได้ เนื่องจากมีประวัติถูกยืมในรายการจอง (แนะนำให้เปลี่ยนสถานะเป็น 'ซ่อมบำรุง/งดใช้' แทน)",
        },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "ไม่สามารถลบอุปกรณ์ได้" },
      { status: 400 },
    );
  }
}
