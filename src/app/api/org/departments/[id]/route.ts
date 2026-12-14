import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

const updateDepartmentSchema = z.object({
  dep_name: z.string().min(2, "กรุณาระบุชื่อแผนก / กลุ่มงาน").optional(),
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

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!isAdminSession(session)) {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 },
    );
  }

  try {
    const { id } = await context.params;
    const depId = Number(id);
    if (!Number.isInteger(depId)) {
      return NextResponse.json(
        { error: "รหัสแผนกไม่ถูกต้อง" },
        { status: 400 },
      );
    }

    const body = await req.json();
    const parsed = updateDepartmentSchema.parse(body);

    const cleanName =
      parsed.dep_name !== undefined
        ? parsed.dep_name.trim().replace(/\s+/g, " ")
        : undefined;

    // ตรวจสอบชื่อแผนกซ้ำกับรายการอื่น (ยกเว้น dep_id ปัจจุบัน)
    if (cleanName !== undefined) {
      const duplicate = await prisma.department.findFirst({
        where: {
          dep_id: { not: depId },
          dep_name: cleanName,
        },
      });

      if (duplicate) {
        return NextResponse.json(
          {
            error: `ชื่อแผนก "${cleanName}" ซ้ำกับแผนกที่มีอยู่ในระบบ (รหัส #${duplicate.dep_id}) ไม่สามารถแก้ไขเป็นชื่อซ้ำได้`,
          },
          { status: 409 },
        );
      }
    }

    const updated = await prisma.department.update({
      where: { dep_id: depId },
      data: {
        ...(cleanName !== undefined ? { dep_name: cleanName } : {}),
        ...(parsed.dep_phone !== undefined
          ? { dep_phone: parsed.dep_phone?.trim() || null }
          : {}),
        ...(parsed.isActive !== undefined ? { isActive: parsed.isActive } : {}),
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
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "ชื่อแผนกซ้ำกับแผนกที่มีอยู่ในระบบ" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "ไม่สามารถอัปเดตข้อมูลแผนกได้" },
      { status: 400 },
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!isAdminSession(session)) {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 },
    );
  }

  try {
    const { id } = await context.params;
    const depId = Number(id);
    if (!Number.isInteger(depId)) {
      return NextResponse.json(
        { error: "รหัสแผนกไม่ถูกต้อง" },
        { status: 400 },
      );
    }

    await prisma.department.delete({ where: { dep_id: depId } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "ไม่สามารถลบข้อมูลแผนกได้ หรือรายการถูกลบไปแล้ว" },
      { status: 400 },
    );
  }
}
