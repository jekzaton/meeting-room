import { prisma } from "@/lib/prisma";
import { getAppBaseUrl } from "./url";

export const DEFAULT_MORPROMT_ENDPOINT =
  "https://morpromt2f.moph.go.th/api/notify/send";

export interface BookingFlexPayloadInput {
  bookingId?: string;
  title: string;
  roomCode: string;
  roomName: string;
  roomLocation?: string | null;
  startTime: Date | string;
  endTime: Date | string;
  attendees: number;
  bookedBy: string;
  department?: string | null;
  internalPhone?: string | null;
  mobilePhone?: string | null;
  description?: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  equipments?: { name: string; quantity: number }[];
  isTest?: boolean;
}

// ป้องกันค่าว่าง "" ที่ทำให้ LINE API ปฏิเสธ HTTP 400
function safeText(value: string | null | undefined, fallback = "-"): string {
  const trimmed = (value ?? "").trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function formatThaiSchedule(
  startInput: Date | string,
  endInput: Date | string,
) {
  const start =
    typeof startInput === "string" ? new Date(startInput) : startInput;
  const end = typeof endInput === "string" ? new Date(endInput) : endInput;

  const sameDay =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate();

  const dateStr = sameDay
    ? start.toLocaleDateString("th-TH", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : `${start.toLocaleDateString("th-TH", {
        day: "numeric",
        month: "short",
      })} – ${end.toLocaleDateString("th-TH", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })}`;

  const timeStr = `${start.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  })} – ${end.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  })} น.`;

  return { dateStr, timeStr };
}

/**
 * สร้างโครงสร้าง LINE Flex Message (Bubble ขนาด mega) สำหรับแจ้งเตือนเข้ากลุ่ม LINE
 */
export function buildBookingLineFlexMessage(
  input: BookingFlexPayloadInput,
  appBaseUrl?: string,
) {
  const { dateStr, timeStr } = formatThaiSchedule(
    input.startTime,
    input.endTime,
  );

  const isApproved = input.status === "APPROVED";
  const badgeConfig = input.isTest
    ? {
        label: "ทดสอบส่งข้อความ",
        bg: "#E0F2FE",
        text: "#0369A1",
        headerStart: "#090D16",
        headerCenter: "#1E1B4B",
        headerEnd: "#0284C7",
        ctaColor: "#0284C7",
      }
    : isApproved
      ? {
          label: "อนุมัติใช้งานแล้ว",
          bg: "#DCFCE7",
          text: "#15803D",
          headerStart: "#064E3B",
          headerCenter: "#0F766E",
          headerEnd: "#059669",
          ctaColor: "#059669",
        }
      : {
          label: "รายการจองใหม่ (รออนุมัติ)",
          bg: "#FEF3C7",
          text: "#B45309",
          headerStart: "#090D16",
          headerCenter: "#1E1B4B",
          headerEnd: "#4F46E5",
          ctaColor: "#4F46E5",
        };

  const equipmentSummary =
    input.equipments && input.equipments.length > 0
      ? input.equipments.map((e) => `${e.name} (×${e.quantity})`).join(", ")
      : "ไม่ขอเบิกอุปกรณ์เพิ่มเติม";

  const phoneParts: string[] = [];
  if (input.internalPhone?.trim()) {
    phoneParts.push(`ภายใน ${input.internalPhone.trim()}`);
  }
  if (input.mobilePhone?.trim()) {
    phoneParts.push(input.mobilePhone.trim());
  }
  const contactPhoneText = phoneParts.length > 0 ? phoneParts.join(" / ") : "-";

  const cleanBaseUrl = (appBaseUrl || getAppBaseUrl()).replace(/\/$/, "");
  const manageUrl = `${cleanBaseUrl}/admin/manageBooking`;

  const bodyContents: Record<string, unknown>[] = [
    // หัวข้อการประชุม
    {
      type: "text",
      text: safeText(input.title, "การประชุม"),
      weight: "bold",
      size: "lg",
      color: "#0F172A",
      wrap: true,
      lineSpacing: "4px",
    },

    // กล่องไฮไลต์วัน-เวลา และห้องประชุม
    {
      type: "box",
      layout: "vertical",
      backgroundColor: "#F8FAFC",
      cornerRadius: "12px",
      paddingAll: "14px",
      margin: "md",
      borderWidth: "1px",
      borderColor: "#E2E8F0",
      spacing: "sm",
      contents: [
        {
          type: "box",
          layout: "horizontal",
          contents: [
            {
              type: "text",
              text: "📅 วันที่ประชุม",
              size: "xs",
              color: "#64748B",
              flex: 4,
            },
            {
              type: "text",
              text: safeText(dateStr),
              size: "xs",
              weight: "bold",
              color: "#0F172A",
              align: "end",
              flex: 6,
              wrap: true,
            },
          ],
        },
        {
          type: "box",
          layout: "horizontal",
          contents: [
            {
              type: "text",
              text: "⏰ ช่วงเวลา",
              size: "xs",
              color: "#64748B",
              flex: 4,
            },
            {
              type: "text",
              text: safeText(timeStr),
              size: "xs",
              weight: "bold",
              color: "#4F46E5",
              align: "end",
              flex: 6,
              wrap: true,
            },
          ],
        },
        {
          type: "separator",
          color: "#E2E8F0",
          margin: "xs",
        },
        {
          type: "box",
          layout: "horizontal",
          contents: [
            {
              type: "text",
              text: "🏢 ห้องประชุม",
              size: "xs",
              color: "#64748B",
              flex: 4,
            },
            {
              type: "text",
              text: `${safeText(input.roomCode)} • ${safeText(input.roomName)}`,
              size: "xs",
              weight: "bold",
              color: "#0F172A",
              align: "end",
              flex: 6,
              wrap: true,
            },
          ],
        },
      ],
    },

    // รายละเอียดผู้ขอใช้ห้องและแผนก
    {
      type: "box",
      layout: "vertical",
      margin: "md",
      spacing: "sm",
      contents: [
        {
          type: "box",
          layout: "horizontal",
          contents: [
            {
              type: "text",
              text: "ผู้ขอใช้ห้อง",
              size: "xs",
              color: "#64748B",
              flex: 4,
            },
            {
              type: "text",
              text: `${safeText(input.bookedBy)} (${input.attendees} คน)`,
              size: "xs",
              weight: "bold",
              color: "#1E293B",
              align: "end",
              flex: 6,
              wrap: true,
            },
          ],
        },
        {
          type: "box",
          layout: "horizontal",
          contents: [
            {
              type: "text",
              text: "แผนก / กลุ่มงาน",
              size: "xs",
              color: "#64748B",
              flex: 4,
            },
            {
              type: "text",
              text: safeText(input.department, "ไม่ระบุแผนก"),
              size: "xs",
              weight: "bold",
              color: "#1E293B",
              align: "end",
              flex: 6,
              wrap: true,
            },
          ],
        },
        {
          type: "box",
          layout: "horizontal",
          contents: [
            {
              type: "text",
              text: "เบอร์โทรติดต่อ",
              size: "xs",
              color: "#64748B",
              flex: 4,
            },
            {
              type: "text",
              text: contactPhoneText,
              size: "xs",
              weight: "bold",
              color: "#0D9488",
              align: "end",
              flex: 6,
              wrap: true,
            },
          ],
        },
        {
          type: "box",
          layout: "horizontal",
          contents: [
            {
              type: "text",
              text: "อุปกรณ์โสตฯ",
              size: "xs",
              color: "#64748B",
              flex: 4,
            },
            {
              type: "text",
              text: safeText(equipmentSummary),
              size: "xs",
              color: "#334155",
              align: "end",
              flex: 6,
              wrap: true,
            },
          ],
        },
      ],
    },
  ];

  if (input.description?.trim()) {
    bodyContents.push(
      {
        type: "separator",
        color: "#F1F5F9",
        margin: "md",
      },
      {
        type: "text",
        text: `หมายเหตุ: ${input.description.trim()}`,
        size: "xs",
        color: "#64748B",
        wrap: true,
        margin: "sm",
      },
    );
  }

  const altTextPrefix = input.isTest
    ? "[ทดสอบ] แจ้งเตือนระบบจองห้องประชุม"
    : isApproved
      ? "[อนุมัติแล้ว] แจ้งเตือนการใช้ห้องประชุม"
      : "[จองห้องประชุมใหม่] รอพิจารณาอนุมัติ";

  return {
    type: "flex" as const,
    altText:
      `${altTextPrefix}: ${safeText(input.title)} (${safeText(input.roomName)} • ${dateStr} ${timeStr})`.slice(
        0,
        390,
      ),
    contents: {
      type: "bubble",
      size: "mega",
      header: {
        type: "box",
        layout: "vertical",
        paddingAll: "18px",
        background: {
          type: "linearGradient",
          angle: "135deg",
          startColor: badgeConfig.headerStart,
          centerColor: badgeConfig.headerCenter,
          endColor: badgeConfig.headerEnd,
        },
        contents: [
          {
            type: "box",
            layout: "horizontal",
            alignItems: "center",
            justifyContent: "space-between",
            contents: [
              {
                type: "text",
                text: "SMART MEETING • รพ.ยางตลาด",
                size: "xxs",
                weight: "bold",
                color: "#A5F3FC",
                flex: 6,
              },
              {
                type: "box",
                layout: "horizontal",
                backgroundColor: badgeConfig.bg,
                cornerRadius: "xxl",
                paddingStart: "10px",
                paddingEnd: "10px",
                paddingTop: "3px",
                paddingBottom: "3px",
                contents: [
                  {
                    type: "text",
                    text: badgeConfig.label,
                    size: "xxs",
                    weight: "bold",
                    color: badgeConfig.text,
                  },
                ],
              },
            ],
          },
          {
            type: "text",
            text: input.isTest
              ? "ทดสอบการเชื่อมต่อ LINE Notify"
              : "แจ้งเตือนรายการจองห้องประชุม",
            size: "md",
            weight: "bold",
            color: "#FFFFFF",
            margin: "sm",
            wrap: true,
          },
        ],
      },
      body: {
        type: "box",
        layout: "vertical",
        backgroundColor: "#FFFFFF",
        paddingAll: "20px",
        contents: bodyContents,
      },
      footer: {
        type: "box",
        layout: "vertical",
        backgroundColor: "#FFFFFF",
        paddingAll: "16px",
        paddingTop: "0px",
        contents: [
          {
            type: "button",
            style: "primary",
            height: "sm",
            color: badgeConfig.ctaColor,
            action: {
              type: "uri",
              label: "ตรวจสอบ / จัดการรายการจอง",
              uri: manageUrl,
            },
          },
        ],
      },
    },
  };
}

/**
 * ดึงค่า Config จากฐานข้อมูล (สร้างค่าเริ่มต้นอัตโนมัติหากยังไม่มี)
 */
export async function getOrCreateLineConfig() {
  return prisma.lineNotifyConfig.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      name: "กลุ่มแจ้งเตือนจองห้องประชุม รพ.ยางตลาด",
      endpointUrl: DEFAULT_MORPROMT_ENDPOINT,
      clientKey: "",
      secretKey: "",
      isEnabled: true,
      notifyOnNewBooking: true,
      notifyOnApproved: false,
    },
  });
}

/**
 * ยิง POST ไปยัง https://morpromt2f.moph.go.th/api/notify/send
 */
export async function sendMorpromtLineFlex(
  flexMessage: ReturnType<typeof buildBookingLineFlexMessage>,
  overrideCredentials?: {
    endpointUrl?: string;
    clientKey?: string;
    secretKey?: string;
  },
) {
  const dbConfig = await getOrCreateLineConfig();

  const endpointUrl =
    overrideCredentials?.endpointUrl?.trim() ||
    dbConfig.endpointUrl.trim() ||
    DEFAULT_MORPROMT_ENDPOINT;
  const clientKey =
    overrideCredentials?.clientKey?.trim() ?? dbConfig.clientKey.trim();
  const secretKey =
    overrideCredentials?.secretKey?.trim() ?? dbConfig.secretKey.trim();

  if (!clientKey || !secretKey) {
    throw new Error(
      "ยังไม่ได้ตั้งค่า client-key หรือ secret-key กรุณากดปุ่มตั้งค่า Key เพื่อบันทึกข้อมูลก่อนส่ง",
    );
  }

  const payload = {
    messages: [flexMessage],
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(endpointUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "client-key": clientKey,
        "secret-key": secretKey,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsedResponse: unknown = rawText;
    try {
      parsedResponse = JSON.parse(rawText);
    } catch {
      // เก็บเป็นข้อความดิบหากไม่ใช่ JSON
    }

    const isSuccess = response.ok;

    await prisma.lineNotifyConfig.update({
      where: { id: "default" },
      data: {
        lastTestedAt: new Date(),
        lastTestStatus: isSuccess ? "SUCCESS" : "ERROR",
        lastTestMessage:
          typeof parsedResponse === "string"
            ? parsedResponse.slice(0, 1000)
            : JSON.stringify(parsedResponse).slice(0, 1000),
      },
    });

    if (!isSuccess) {
      throw new Error(
        `MorPromt2F API ตอบกลับสถานะ HTTP ${response.status}: ${
          typeof parsedResponse === "string"
            ? parsedResponse
            : JSON.stringify(parsedResponse)
        }`,
      );
    }

    return {
      ok: true,
      status: response.status,
      data: parsedResponse,
      sentPayload: payload,
    };
  } catch (err) {
    const errMsg =
      err instanceof Error
        ? err.message
        : "ไม่สามารถเชื่อมต่อ MorPromt2F API ได้";
    await prisma.lineNotifyConfig
      .update({
        where: { id: "default" },
        data: {
          lastTestedAt: new Date(),
          lastTestStatus: "ERROR",
          lastTestMessage: errMsg.slice(0, 1000),
        },
      })
      .catch(() => {});
    throw new Error(errMsg);
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function notifyNewBookingToLineGroup(
  bookings: BookingFlexPayloadInput[],
  appBaseUrl?: string,
) {
  if (bookings.length === 0) return;
  const config = await getOrCreateLineConfig();
  if (!config.isEnabled || !config.notifyOnNewBooking) return;
  if (!config.clientKey.trim() || !config.secretKey.trim()) return;

  for (const booking of bookings) {
    const flexMsg = buildBookingLineFlexMessage(booking, appBaseUrl);
    await sendMorpromtLineFlex(flexMsg);
  }
}
