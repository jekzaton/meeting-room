import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { deleteRoomImageFiles, normalizeRoomImages } from "@/lib/room-storage";
import { z } from "zod";

const updateRoomSchema = z.object({
  name: z.string().min(2).optional(),
  code: z.string().min(2).optional(),
  capacity: z.coerce.number().int().min(1).optional(),
  location: z.string().min(2).optional(),
  description: z.string().optional().nullable(),
  images: z.array(z.string()).optional(),
  colorTheme: z.string().min(1).optional(),
  status: z.enum(["AVAILABLE", "MAINTENANCE"]).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  const isAdmin =
    (session?.user as { accountTable?: string })?.accountTable === "ADMIN";
  if (!isAdmin) {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 },
    );
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateRoomSchema.parse(body);

    const existing = await prisma.room.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "ไม่พบข้อมูลห้องประชุมที่ต้องการแก้ไข" },
        { status: 404 },
      );
    }

    const oldImages = normalizeRoomImages(existing.images);
    const nextImages =
      parsed.images !== undefined
        ? normalizeRoomImages(parsed.images)
        : oldImages;

    const updated = await prisma.room.update({
      where: { id },
      data: {
        ...(parsed.name !== undefined ? { name: parsed.name.trim() } : {}),
        ...(parsed.code !== undefined
          ? { code: parsed.code.trim().toUpperCase() }
          : {}),
        ...(parsed.capacity !== undefined ? { capacity: parsed.capacity } : {}),
        ...(parsed.location !== undefined
          ? { location: parsed.location.trim() }
          : {}),
        ...(parsed.description !== undefined
          ? { description: parsed.description?.trim() || null }
          : {}),
        ...(parsed.images !== undefined ? { images: nextImages } : {}),
        ...(parsed.colorTheme !== undefined
          ? { colorTheme: parsed.colorTheme }
          : {}),
        ...(parsed.status !== undefined ? { status: parsed.status } : {}),
      },
      include: {
        _count: { select: { bookings: true } },
      },
    });

    // หากมีการลบรูปภาพออกขณะแก้ไข ให้ลบไฟล์จริงออกจากเซิร์ฟเวอร์ทันที
    if (parsed.images !== undefined) {
      const removedImages = oldImages.filter(
        (url) => !nextImages.includes(url),
      );
      if (removedImages.length > 0) {
        await deleteRoomImageFiles(removedImages);
      }
    }

    return NextResponse.json({
      ...updated,
      images: nextImages,
    });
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
        { error: "รหัสห้องประชุมซ้ำกับห้องที่มีอยู่ในระบบ" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "ไม่สามารถอัปเดตข้อมูลห้องประชุมได้" },
      { status: 400 },
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  const isAdmin =
    (session?.user as { accountTable?: string })?.accountTable === "ADMIN";
  if (!isAdmin) {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 },
    );
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.room.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "ไม่พบข้อมูลห้องประชุม" },
        { status: 404 },
      );
    }

    const oldImages = normalizeRoomImages(existing.images);

    await prisma.room.delete({ where: { id } });

    // ลบไฟล์รูปทั้งหมดของห้องนี้ออกจากเซิร์ฟเวอร์
    if (oldImages.length > 0) {
      await deleteRoomImageFiles(oldImages);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return NextResponse.json(
        {
          error:
            "ไม่สามารถลบห้องประชุมนี้ได้ เนื่องจากมีประวัติการจองผูกอยู่ (แนะนำให้เปลี่ยนสถานะเป็น 'ปิดปรับปรุง' แทน)",
        },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "ไม่สามารถลบห้องประชุมได้" },
      { status: 400 },
    );
  }
}
