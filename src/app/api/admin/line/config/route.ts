import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_MORPROMT_ENDPOINT,
  getOrCreateLineConfig,
} from "@/lib/line-notify";
import { z } from "zod";

const updateLineConfigSchema = z.object({
  name: z.string().min(1).max(150).optional(),
  endpointUrl: z
    .string()
    .url("รูปแบบ URL Endpoint ไม่ถูกต้อง")
    .default(DEFAULT_MORPROMT_ENDPOINT),
  clientKey: z.string().min(1, "กรุณาระบุ client-key").max(255),
  secretKey: z.string().min(1, "กรุณาระบุ secret-key").max(255),
  isEnabled: z.boolean().optional(),
  notifyOnNewBooking: z.boolean().optional(),
  notifyOnApproved: z.boolean().optional(),
});

const toggleSettingsSchema = z.object({
  isEnabled: z.boolean().optional(),
  notifyOnNewBooking: z.boolean().optional(),
  notifyOnApproved: z.boolean().optional(),
});

function isAdminSession(session: unknown): boolean {
  const s = session as { user?: { accountTable?: string } } | null;
  return s?.user?.accountTable === "ADMIN";
}

export async function GET() {
  const session = await auth();
  if (!isAdminSession(session)) {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin)" },
      { status: 403 },
    );
  }

  const config = await getOrCreateLineConfig();
  return NextResponse.json({
    ...config,
    lastTestedAt: config.lastTestedAt
      ? config.lastTestedAt.toISOString()
      : null,
  });
}

// บันทึก client-key และ secret-key จาก Modal ลงฐานข้อมูล
export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!isAdminSession(session)) {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin)" },
      { status: 403 },
    );
  }

  try {
    const body = await req.json();
    const parsed = updateLineConfigSchema.parse(body);

    const saved = await prisma.lineNotifyConfig.upsert({
      where: { id: "default" },
      update: {
        ...(parsed.name !== undefined ? { name: parsed.name.trim() } : {}),
        endpointUrl: parsed.endpointUrl.trim(),
        clientKey: parsed.clientKey.trim(),
        secretKey: parsed.secretKey.trim(),
        ...(parsed.isEnabled !== undefined
          ? { isEnabled: parsed.isEnabled }
          : {}),
        ...(parsed.notifyOnNewBooking !== undefined
          ? { notifyOnNewBooking: parsed.notifyOnNewBooking }
          : {}),
        ...(parsed.notifyOnApproved !== undefined
          ? { notifyOnApproved: parsed.notifyOnApproved }
          : {}),
      },
      create: {
        id: "default",
        name: parsed.name?.trim() || "กลุ่มแจ้งเตือนจองห้องประชุม รพ.ยางตลาด",
        endpointUrl: parsed.endpointUrl.trim(),
        clientKey: parsed.clientKey.trim(),
        secretKey: parsed.secretKey.trim(),
        isEnabled: parsed.isEnabled ?? true,
        notifyOnNewBooking: parsed.notifyOnNewBooking ?? true,
        notifyOnApproved: parsed.notifyOnApproved ?? false,
      },
    });

    return NextResponse.json({
      ...saved,
      lastTestedAt: saved.lastTestedAt
        ? saved.lastTestedAt.toISOString()
        : null,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "ข้อมูล Key ไม่ถูกต้อง" },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "ไม่สามารถบันทึกการตั้งค่า LINE ได้" },
      { status: 500 },
    );
  }
}

// อัปเดตสวิตช์เปิด/ปิดการแจ้งเตือนอัตโนมัติ
export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!isAdminSession(session)) {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin)" },
      { status: 403 },
    );
  }

  try {
    const body = await req.json();
    const parsed = toggleSettingsSchema.parse(body);
    await getOrCreateLineConfig();

    const updated = await prisma.lineNotifyConfig.update({
      where: { id: "default" },
      data: {
        ...(parsed.isEnabled !== undefined
          ? { isEnabled: parsed.isEnabled }
          : {}),
        ...(parsed.notifyOnNewBooking !== undefined
          ? { notifyOnNewBooking: parsed.notifyOnNewBooking }
          : {}),
        ...(parsed.notifyOnApproved !== undefined
          ? { notifyOnApproved: parsed.notifyOnApproved }
          : {}),
      },
    });

    return NextResponse.json({
      ...updated,
      lastTestedAt: updated.lastTestedAt
        ? updated.lastTestedAt.toISOString()
        : null,
    });
  } catch {
    return NextResponse.json(
      { error: "ไม่สามารถอัปเดตสถานะการแจ้งเตือนได้" },
      { status: 400 },
    );
  }
}
