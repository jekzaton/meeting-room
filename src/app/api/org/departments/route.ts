import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

const createDepartmentSchema = z.object({
  dep_name: z
    .string()
    .min(2, "กรุณาระบุชื่อแผนก / กลุ่มงานอย่างน้อย 2 ตัวอักษร"),
  dep_phone: z
    .string()
    .max(20, "เบอร์โทรศัพท์ต้องไม่เกิน 20 ตัวอักษร")
    .optional()
    .nullable(),
  isActive: z.boolean().optional(),
});

function isAdminSession(session: unknown): boolean {
  const s = session as { user?: { accountTable?: string } } | null;
  return s?.user?.accountTable === "ADMIN";
}

export async function GET() {
  const session = await auth();
  if (!isAdminSession(session)) {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 },
    );
  }

  const departments = await prisma.department.findMany({
    orderBy: [{ updatedAt: "desc" }, { dep_id: "desc" }],
  });

  return NextResponse.json(departments);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!isAdminSession(session)) {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 },
    );
  }

  try {
    const body = await req.json();
    const parsed = createDepartmentSchema.parse(body);

    const cleanName = parsed.dep_name.trim().replace(/\s+/g, " ");
    const cleanPhone = parsed.dep_phone?.trim() || null;

    // ตรวจสอบชื่อแผนกซ้ำในระบบ
    const duplicate = await prisma.department.findFirst({
      where: { dep_name: cleanName },
    });

    if (duplicate) {
      return NextResponse.json(
        {
          error: `ชื่อแผนก "${cleanName}" มีอยู่ในระบบแล้ว (รหัส #${duplicate.dep_id}) ไม่สามารถเพิ่มชื่อซ้ำได้`,
        },
        { status: 409 },
      );
    }

    const created = await prisma.department.create({
      data: {
        dep_name: cleanName,
        dep_phone: cleanPhone,
        isActive: parsed.isActive ?? true,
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
        { error: "ชื่อแผนกนี้มีอยู่ในระบบแล้ว ไม่สามารถเพิ่มชื่อซ้ำได้" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "ไม่สามารถเพิ่มแผนกได้" },
      { status: 400 },
    );
  }
}
