import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

const updatePositionSchema = z.object({
  ps_name: z.string().min(2, "กรุณาระบุชื่อตำแหน่ง").optional(),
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
    const psId = Number(id);
    if (!Number.isInteger(psId)) {
      return NextResponse.json(
        { error: "รหัสตำแหน่งไม่ถูกต้อง" },
        { status: 400 },
      );
    }

    const body = await req.json();
    const parsed = updatePositionSchema.parse(body);

    const cleanName =
      parsed.ps_name !== undefined
        ? parsed.ps_name.trim().replace(/\s+/g, " ")
        : undefined;

    // ตรวจสอบชื่อตำแหน่งซ้ำกับรายการอื่น (ยกเว้น ps_id ปัจจุบัน)
    if (cleanName !== undefined) {
      const duplicate = await prisma.position.findFirst({
        where: {
          ps_id: { not: psId },
          ps_name: cleanName,
        },
      });

      if (duplicate) {
        return NextResponse.json(
          {
            error: `ชื่อตำแหน่ง "${cleanName}" ซ้ำกับตำแหน่งที่มีอยู่ในระบบ (รหัส #${duplicate.ps_id}) ไม่สามารถแก้ไขเป็นชื่อซ้ำได้`,
          },
          { status: 409 },
        );
      }
    }

    const updated = await prisma.position.update({
      where: { ps_id: psId },
      data: {
        ...(cleanName !== undefined ? { ps_name: cleanName } : {}),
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
        { error: "ชื่อตำแหน่งซ้ำกับตำแหน่งที่มีอยู่ในระบบ" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "ไม่สามารถอัปเดตข้อมูลตำแหน่งได้" },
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
    const psId = Number(id);
    if (!Number.isInteger(psId)) {
      return NextResponse.json(
        { error: "รหัสตำแหน่งไม่ถูกต้อง" },
        { status: 400 },
      );
    }

    await prisma.position.delete({ where: { ps_id: psId } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "ไม่สามารถลบข้อมูลตำแหน่งได้ หรือรายการถูกลบไปแล้ว" },
      { status: 400 },
    );
  }
}
