import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

const createPositionSchema = z.object({
  ps_name: z.string().min(2, "กรุณาระบุชื่อตำแหน่งอย่างน้อย 2 ตัวอักษร"),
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

  const positions = await prisma.position.findMany({
    orderBy: [{ updatedAt: "desc" }, { ps_id: "desc" }],
  });

  return NextResponse.json(positions);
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
    const parsed = createPositionSchema.parse(body);

    const cleanName = parsed.ps_name.trim().replace(/\s+/g, " ");

    // ตรวจสอบชื่อตำแหน่งซ้ำในระบบ
    const duplicate = await prisma.position.findFirst({
      where: { ps_name: cleanName },
    });

    if (duplicate) {
      return NextResponse.json(
        {
          error: `ชื่อตำแหน่ง "${cleanName}" มีอยู่ในระบบแล้ว (รหัส #${duplicate.ps_id}) ไม่สามารถเพิ่มชื่อซ้ำได้`,
        },
        { status: 409 },
      );
    }

    const created = await prisma.position.create({
      data: {
        ps_name: cleanName,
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
        { error: "ชื่อตำแหน่งนี้มีอยู่ในระบบแล้ว ไม่สามารถเพิ่มชื่อซ้ำได้" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "ไม่สามารถเพิ่มตำแหน่งได้" },
      { status: 400 },
    );
  }
}
