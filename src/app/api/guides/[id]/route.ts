import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteGuidePdfFile } from "@/lib/guide-storage";
import { z } from "zod";

const updateGuideSchema = z.object({
  title: z
    .string()
    .min(2, "กรุณาระบุชื่อคู่มืออย่างน้อย 2 ตัวอักษร")
    .max(200)
    .optional(),
  description: z.string().optional().nullable(),
  targetRole: z.enum(["USER", "ADMIN"]).optional(),
  version: z.string().min(1).max(30).optional(),
  pdfUrl: z.string().min(1).optional(),
  fileName: z.string().optional().nullable(),
  fileSize: z.coerce.number().int().nonnegative().optional().nullable(),
  sortOrder: z.coerce.number().int().optional(),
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
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin)" },
      { status: 403 },
    );
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateGuideSchema.parse(body);

    const existing = await prisma.meetingGuide.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "ไม่พบข้อมูลคู่มือที่ต้องการแก้ไข" },
        { status: 404 },
      );
    }

    const updated = await prisma.meetingGuide.update({
      where: { id },
      data: {
        ...(parsed.title !== undefined ? { title: parsed.title.trim() } : {}),
        ...(parsed.description !== undefined
          ? { description: parsed.description?.trim() || null }
          : {}),
        ...(parsed.targetRole !== undefined
          ? { targetRole: parsed.targetRole }
          : {}),
        ...(parsed.version !== undefined
          ? { version: parsed.version.trim() }
          : {}),
        ...(parsed.pdfUrl !== undefined
          ? { pdfUrl: parsed.pdfUrl.trim() }
          : {}),
        ...(parsed.fileName !== undefined
          ? { fileName: parsed.fileName?.trim() || null }
          : {}),
        ...(parsed.fileSize !== undefined ? { fileSize: parsed.fileSize } : {}),
        ...(parsed.sortOrder !== undefined
          ? { sortOrder: parsed.sortOrder }
          : {}),
        ...(parsed.isActive !== undefined ? { isActive: parsed.isActive } : {}),
      },
    });

    // หากเปลี่ยนไฟล์ PDF ใหม่ ให้ลบไฟล์ PDF เก่าออกจากดิสก์
    if (parsed.pdfUrl && parsed.pdfUrl !== existing.pdfUrl) {
      await deleteGuidePdfFile(existing.pdfUrl);
    }

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "ไม่สามารถอัปเดตข้อมูลคู่มือได้" },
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
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin)" },
      { status: 403 },
    );
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.meetingGuide.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "ไม่พบข้อมูลคู่มือที่ต้องการลบ" },
        { status: 404 },
      );
    }

    await prisma.meetingGuide.delete({ where: { id } });
    await deleteGuidePdfFile(existing.pdfUrl);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "ไม่สามารถลบคู่มือได้" },
      { status: 400 },
    );
  }
}
