import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { normalizeRoomImages } from "@/lib/room-storage";
import { z } from "zod";

const createRoomSchema = z.object({
  name: z.string().min(2, "กรุณาระบุชื่อห้องประชุมอย่างน้อย 2 ตัวอักษร"),
  code: z.string().min(2, "กรุณาระบุรหัสห้องประชุม (เช่น RM-101)"),
  capacity: z.coerce.number().int().min(1, "ความจุต้องอย่างน้อย 1 ที่นั่ง"),
  location: z.string().min(2, "กรุณาระบุอาคาร / ชั้น / สถานที่ตั้ง"),
  description: z.string().optional().nullable(),
  images: z.array(z.string()).optional(),
  colorTheme: z.string().min(1).optional(),
  status: z.enum(["AVAILABLE", "MAINTENANCE"]).optional(),
});

export async function GET() {
  const rooms = await prisma.room.findMany({
    include: {
      _count: { select: { bookings: true } },
    },
    orderBy: { code: "asc" },
  });

  return NextResponse.json(
    rooms.map((r) => ({
      ...r,
      images: normalizeRoomImages(r.images),
    })),
  );
}

export async function POST(req: NextRequest) {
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
    const body = await req.json();
    const parsed = createRoomSchema.parse(body);
    const images = normalizeRoomImages(parsed.images);

    const created = await prisma.room.create({
      data: {
        name: parsed.name.trim(),
        code: parsed.code.trim().toUpperCase(),
        capacity: parsed.capacity,
        location: parsed.location.trim(),
        description: parsed.description?.trim() || null,
        images,
        colorTheme:
          parsed.colorTheme || "from-indigo-600 via-violet-600 to-cyan-600",
        status: parsed.status ?? "AVAILABLE",
      },
      include: {
        _count: { select: { bookings: true } },
      },
    });

    return NextResponse.json({ ...created, images }, { status: 201 });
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
        { error: "รหัสห้องประชุมนี้มีอยู่ในระบบแล้ว กรุณาใช้รหัสอื่น" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "ไม่สามารถเพิ่มห้องประชุมได้" },
      { status: 400 },
    );
  }
}
