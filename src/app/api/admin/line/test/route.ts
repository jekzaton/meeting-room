import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  buildBookingLineFlexMessage,
  sendMorpromtLineFlex,
  type BookingFlexPayloadInput,
} from "@/lib/line-notify";
import { z } from "zod";
import { getAppBaseUrl } from "@/lib/url";

const testSendSchema = z.object({
  title: z.string().min(1, "กรุณาระบุหัวข้อการประชุมทดสอบ"),
  roomCode: z.string().min(1),
  roomName: z.string().min(1),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  attendees: z.coerce.number().int().min(1).default(10),
  bookedBy: z.string().min(1),
  department: z.string().optional().nullable(),
  internalPhone: z.string().optional().nullable(),
  mobilePhone: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  status: z.enum(["PENDING", "APPROVED"]).default("PENDING"),
  isTest: z.boolean().default(true),
  equipments: z
    .array(z.object({ name: z.string(), quantity: z.number() }))
    .optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  const isAdmin =
    (session?.user as { accountTable?: string } | undefined)?.accountTable ===
    "ADMIN";
  if (!isAdmin) {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin)" },
      { status: 403 },
    );
  }

  try {
    const body = await req.json();
    const parsed = testSendSchema.parse(body);

    const payloadInput: BookingFlexPayloadInput = {
      title: parsed.title,
      roomCode: parsed.roomCode,
      roomName: parsed.roomName,
      startTime: parsed.startTime,
      endTime: parsed.endTime,
      attendees: parsed.attendees,
      bookedBy: parsed.bookedBy,
      department: parsed.department ?? null,
      internalPhone: parsed.internalPhone ?? null,
      mobilePhone: parsed.mobilePhone ?? null,
      description: parsed.description ?? null,
      status: parsed.status,
      isTest: parsed.isTest,
      equipments: parsed.equipments ?? [],
    };

    const appBaseUrl = getAppBaseUrl(req);
    const flexMessage = buildBookingLineFlexMessage(payloadInput, appBaseUrl);
    const result = await sendMorpromtLineFlex(flexMessage);

    return NextResponse.json({
      success: true,
      message: "ส่งข้อความ Flex Message เข้ากลุ่ม LINE เรียบร้อยแล้ว",
      apiResponse: result.data,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "ข้อมูลทดสอบไม่ถูกต้อง" },
        { status: 400 },
      );
    }
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "ไม่สามารถส่งข้อความทดสอบไปยัง LINE ได้",
      },
      { status: 400 },
    );
  }
}
