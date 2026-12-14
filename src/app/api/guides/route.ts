import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createGuideSchema = z.object({
  title: z.string().min(2, "กรุณาระบุชื่อคู่มืออย่างน้อย 2 ตัวอักษร").max(200),
  description: z.string().optional().nullable(),
  targetRole: z.enum(["USER", "ADMIN"]).default("USER"),
  version: z.string().min(1).max(30).default("v1.0"),
  pdfUrl: z.string().min(1, "กรุณาอัปโหลดไฟล์ PDF หรือระบุลิงก์เอกสาร"),
  fileName: z.string().optional().nullable(),
  fileSize: z.coerce.number().int().nonnegative().optional().nullable(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

function isAdminSession(session: unknown): boolean {
  const s = session as { user?: { accountTable?: string } } | null;
  return s?.user?.accountTable === "ADMIN";
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const isAdmin = isAdminSession(session);
  const { searchParams } = new URL(req.url);
  const targetRole = searchParams.get("targetRole");

  const guides = await prisma.meetingGuide.findMany({
    where: {
      ...(!isAdmin ? { isActive: true } : {}),
      ...(targetRole === "USER" || targetRole === "ADMIN"
        ? { targetRole }
        : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json(guides);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!isAdminSession(session)) {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin)" },
      { status: 403 },
    );
  }

  try {
    const body = await req.json();
    const parsed = createGuideSchema.parse(body);

    const created = await prisma.meetingGuide.create({
      data: {
        title: parsed.title.trim(),
        description: parsed.description?.trim() || null,
        targetRole: parsed.targetRole,
        version: parsed.version.trim() || "v1.0",
        pdfUrl: parsed.pdfUrl.trim(),
        fileName: parsed.fileName?.trim() || null,
        fileSize: parsed.fileSize ?? null,
        sortOrder: parsed.sortOrder,
        isActive: parsed.isActive,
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
    return NextResponse.json(
      { error: "ไม่สามารถเพิ่มคู่มือการใช้งานได้" },
      { status: 400 },
    );
  }
}
