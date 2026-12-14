import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

const createEquipmentSchema = z.object({
  name: z.string().min(2, "กรุณาระบุชื่ออุปกรณ์อย่างน้อย 2 ตัวอักษร"),
  code: z.string().min(2, "กรุณาระบุรหัสอุปกรณ์ (เช่น EQ-001)"),
  category: z.string().min(1, "กรุณาระบุหมวดหมู่อุปกรณ์"),
  totalQty: z.coerce.number().int().min(1, "จำนวนต้องอย่างน้อย 1 ชุด/ชิ้น"),
  status: z.enum(["ACTIVE", "MAINTENANCE"]).optional(),
});

export async function GET() {
  const equipments = await prisma.equipment.findMany({
    include: {
      _count: {
        select: { bookings: true },
      },
    },
    orderBy: { code: "asc" },
  });

  return NextResponse.json(equipments);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json(
      { error: "กรุณาเข้าสู่ระบบก่อนทำรายการ" },
      { status: 401 },
    );
  }

  try {
    const body = await req.json();
    const parsed = createEquipmentSchema.parse(body);

    const created = await prisma.equipment.create({
      data: {
        name: parsed.name.trim(),
        code: parsed.code.trim().toUpperCase(),
        category: parsed.category.trim(),
        totalQty: parsed.totalQty,
        status: parsed.status ?? "ACTIVE",
      },
      include: {
        _count: {
          select: { bookings: true },
        },
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" },
        { status: 400 },
      );
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "รหัสอุปกรณ์นี้มีอยู่ในระบบแล้ว กรุณาใช้รหัสอื่น" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "ไม่สามารถเพิ่มอุปกรณ์ได้" },
      { status: 400 },
    );
  }
}
