import fs from "node:fs/promises";
import path from "node:path";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { prisma } from "@/lib/prisma";

const FONT_DIR = path.join(process.cwd(), "public", "fonts");
const GUIDES_DIR = path.join(process.cwd(), "public", "uploads", "guides");

const THAI_FONT_REGULAR_URL =
  "https://raw.githubusercontent.com/google/fonts/main/ofl/sarabun/Sarabun-Regular.ttf";
const THAI_FONT_BOLD_URL =
  "https://raw.githubusercontent.com/google/fonts/main/ofl/sarabun/Sarabun-Bold.ttf";

interface GuideSection {
  heading: string;
  steps: string[];
  tip?: string;
}

interface BuiltInGuideSpec {
  targetRole: "USER" | "ADMIN";
  fileSlug: string;
  title: string;
  subtitle: string;
  description: string;
  version: string;
  sortOrder: number;
  accentRgb: [number, number, number];
  sections: GuideSection[];
}

const BUILT_IN_GUIDES: BuiltInGuideSpec[] = [
  {
    targetRole: "USER",
    fileSlug: "yth-meeting-user-guide-v1.pdf",
    title:
      "คู่มือการใช้งานระบบจองห้องประชุมออนไลน์ (สำหรับบุคลากร / ผู้ใช้งาน)",
    subtitle: "Smart Meeting Room • โรงพยาบาลยางตลาด จังหวัดกาฬสินธุ์",
    description:
      "อธิบายขั้นตอนการเข้าสู่ระบบด้วย Provider ID หรือบัญชีบุคลากร การตรวจสอบตารางห้องว่าง ขั้นตอนการจองห้องประชุมหลายช่วงเวลา และการขอเบิกอุปกรณ์โสตทัศนูปกรณ์",
    version: "v1.0",
    sortOrder: 1,
    accentRgb: [0.05, 0.45, 0.85], // Sky / Blue
    sections: [
      {
        heading: "1. การเข้าสู่ระบบและการตรวจสอบตารางห้องประชุมว่าง",
        steps: [
          "เปิดเบราว์เซอร์ไปยัง URL ของระบบจองห้องประชุมโรงพยาบาลยางตลาด (/meeting-room)",
          "หน้าแรกจะแสดงปฏิทินการใช้ห้องประชุมประจำเดือน แยกสีตามห้องประชุมแต่ละห้องอย่างชัดเจน",
          "คลิกที่แถบสีรายการประชุมบนปฏิทิน เพื่อดูรายละเอียดหัวข้อประชุม ผู้ขอใช้ห้อง และเบอร์โทรภายใน",
          "กดปุ่ม 'เข้าสู่ระบบ' มุมขวาบน สามารถเลือกเข้าสู่ระบบได้ทั้งบัญชี Provider ID (Health ID) หรือรหัสผ่านบุคลากร",
        ],
        tip: "บุคลากรสามารถเข้าสู่ระบบด้วย Provider ID เพื่อดึงชื่อ-สกุล และตำแหน่งจากฐานข้อมูลกระทรวงสาธารณสุขได้ทันที",
      },
      {
        heading: "2. ขั้นตอนการจองห้องประชุมออนไลน์",
        steps: [
          "ไปที่เมนู 'จองห้องประชุม' (/admin/booking) จากแถบเมนูด้านซ้าย",
          "ขั้นตอนที่ 1 (วันและเวลา): เลือกวันที่เริ่มต้น–วันที่สิ้นสุด และระบุช่วงเวลาประชุม (เพิ่มได้หลายช่วงเวลาในครั้งเดียว)",
          "ขั้นตอนที่ 2 (เลือกห้องประชุมว่าง): ระบบจะกรองเฉพาะห้องที่ว่างในช่วงเวลาดังกล่าว กดคลิกเลือกห้องที่ต้องการ (กดที่รูปภาพเพื่อดูภาพขยายได้)",
          "ขั้นตอนที่ 3 (รายละเอียดการประชุม): กรอกหัวข้อการประชุม จำนวนผู้เข้าร่วม แผนก/กลุ่มงาน และเบอร์โทรภายในหน่วยงาน",
          "หากต้องการใช้งานไมโครโฟน โปรเจคเตอร์ หรือชุดประชุมทางไกล ให้เลือกอุปกรณ์และระบุจำนวนชิ้นให้ครบถ้วน",
        ],
        tip: "ระบบจะตรวจสอบเวลาชนและความจุที่นั่งให้อัตโนมัติ ป้องกันการจองซ้ำซ้อนในห้องเดียวกัน",
      },
      {
        heading: "3. การติดตามสถานะอนุมัติและแจ้งเตือนผ่าน LINE",
        steps: [
          "เมื่อส่งคำขอจองเรียบร้อย สถานะเริ่มต้นจะเป็น 'รออนุมัติ' และระบบจะส่งแจ้งเตือนไปยังกลุ่ม LINE เจ้าหน้าที่ผู้ดูแลทันที",
          "ผู้ขอใช้ห้องสามารถตรวจสอบสถานะการอนุมัติได้จากหน้า 'ภาพรวมและปฏิทิน'",
          "หากต้องการเลื่อนวัน-เวลา หรือยกเลิกการจองเร่งด่วน กรุณาติดต่อผู้ดูแลระบบผ่านเบอร์โทรภายในศูนย์เทคโนโลยีสารสนเทศ",
        ],
      },
    ],
  },
  {
    targetRole: "ADMIN",
    fileSlug: "yth-meeting-admin-guide-v1.pdf",
    title: "คู่มือการบริหารจัดการระบบจองห้องประชุม (สำหรับผู้ดูแลระบบ Admin)",
    subtitle: "Admin Control Center • โรงพยาบาลยางตลาด จังหวัดกาฬสินธุ์",
    description:
      "คู่มือสำหรับผู้ดูแลระบบ ครอบคลุมการพิจารณาอนุมัติ/ไม่อนุมัติ/แก้ไขเลื่อนวันเวลาจอง การจัดการห้องประชุมและอุปกรณ์ การซิงค์ข้อมูลบุคลากร และการตั้งค่า LINE Notify",
    version: "v1.0",
    sortOrder: 2,
    accentRgb: [0.31, 0.27, 0.9], // Indigo / Violet
    sections: [
      {
        heading:
          "1. การพิจารณาอนุมัติ แก้ไข และเลื่อนกำหนดการจอง (/admin/manageBooking)",
        steps: [
          "เข้าสู่เมนู 'จัดการรายการจอง' เพื่อดูรายการจองทั้งหมดในรูปแบบตาราง พร้อมการ์ดสรุปยอดตามช่วงวันที่",
          "ใช้ตัวกรองด้านบนเพื่อค้นหาตามชื่อเรื่อง ห้องประชุม หรือเลือกช่วงวันที่ (วันนี้ / 7 วันข้างหน้า / เดือนนี้)",
          "ในคอลัมน์ 'การจัดการ' ด้านขวา สามารถกดปุ่ม 'อนุมัติ', 'ไม่อนุมัติ' หรือ 'ยกเลิก' ได้ทันที",
          "หากผู้ขอใช้ห้องขอเลื่อนวัน-เวลาหรือเปลี่ยนห้องประชุม ให้กดปุ่ม 'แก้ไข / เลื่อน' เพื่อปรับกำหนดการพร้อมระบบเช็กเวลาชนอัตโนมัติ",
        ],
        tip: "ยอดตัวเลขบนการ์ด KPI ด้านบนทั้ง 4 ใบจะคำนวณตามช่วงวันที่ที่เลือกกรองแบบเรียลไทม์",
      },
      {
        heading: "2. การจัดการห้องประชุม อุปกรณ์โสตฯ และฐานข้อมูลบุคลากร",
        steps: [
          "เมนู 'จัดการห้องประชุม': เพิ่ม/แก้ไขห้องประชุม กำหนดความจุที่นั่ง สีประจำห้อง และอัปโหลดภาพบรรยากาศหลายรูป",
          "เมนู 'จัดการอุปกรณ์': กำหนดรายการอุปกรณ์โสตฯ จำนวนคงเหลือ และสถานะพร้อมใช้งาน/ซ่อมบำรุง",
          "เมนู 'จัดการผู้ใช้งาน': รองรับการ Resync ข้อมูลบุคลากร แผนก และตำแหน่งจากฐานข้อมูลบุคลากรโรงพยาบาลโดยตรง",
        ],
      },
      {
        heading: "3. การตั้งค่าและทดสอบแจ้งเตือนเข้ากลุ่ม LINE (/admin/line)",
        steps: [
          "เข้าไปที่เมนู 'ทดสอบ Line' (/admin/line) และกดปุ่ม 'ตั้งค่า client-key / secret-key'",
          "กรอกค่า client-key และ secret-key จากระบบ MOPH MorPromt2F แล้วกดบันทึกข้อมูลลงฐานข้อมูล",
          "เปิดสวิตช์ 'ส่งเข้ากลุ่มทันทีเมื่อมีรายการจองเข้ามา' เพื่อให้ระบบส่งการ์ด Flex Message เข้ากลุ่ม LINE อัตโนมัติ",
          "สามารถเลือกข้อมูลรายการจองจริงมาทดสอบส่ง Flex Message และตรวจสอบลิงก์ปุ่มเปิดหน้าจัดการได้ทันที",
        ],
        tip: "ปุ่ม 'ตรวจสอบ / จัดการรายการจอง' ในการ์ด LINE จะปรับโดเมนอัตโนมัติทั้งบนเครื่อง Local และ Production Docker",
      },
    ],
  },
];

async function ensureThaiFonts(): Promise<{
  regularBytes: Uint8Array;
  boldBytes: Uint8Array;
}> {
  await fs.mkdir(FONT_DIR, { recursive: true });
  const regularPath = path.join(FONT_DIR, "Sarabun-Regular.ttf");
  const boldPath = path.join(FONT_DIR, "Sarabun-Bold.ttf");

  let regularBytes: Uint8Array;
  let boldBytes: Uint8Array;

  try {
    regularBytes = await fs.readFile(regularPath);
  } catch {
    const res = await fetch(THAI_FONT_REGULAR_URL);
    if (!res.ok) throw new Error("ไม่สามารถดาวน์โหลดฟอนต์ภาษาไทยได้");
    regularBytes = new Uint8Array(await res.arrayBuffer());
    await fs.writeFile(regularPath, regularBytes);
  }

  try {
    boldBytes = await fs.readFile(boldPath);
  } catch {
    const res = await fetch(THAI_FONT_BOLD_URL);
    if (!res.ok) {
      boldBytes = regularBytes;
    } else {
      boldBytes = new Uint8Array(await res.arrayBuffer());
      await fs.writeFile(boldPath, boldBytes);
    }
  }

  return { regularBytes, boldBytes };
}

/**
 * ตัดบรรทัดข้อความภาษาไทย/อังกฤษให้พอดีความกว้างหน้ากระดาษ A4
 */
function wrapTextByWidth(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  const paragraphs = text.split("\n");

  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push("");
      continue;
    }

    // แยกคำตามช่องว่างหรืออักขระภาษาไทย
    const tokens =
      typeof Intl !== "undefined" && "Segmenter" in Intl
        ? Array.from(
            new Intl.Segmenter("th", { granularity: "word" }).segment(para),
            (s) => s.segment,
          )
        : para.split("");

    let currentLine = "";
    for (const token of tokens) {
      const candidate = currentLine + token;
      const width = font.widthOfTextAtSize(candidate, fontSize);
      if (width > maxWidth && currentLine.length > 0) {
        lines.push(currentLine.trimEnd());
        currentLine = token.trimStart();
      } else {
        currentLine = candidate;
      }
    }
    if (currentLine.trim().length > 0) {
      lines.push(currentLine.trimEnd());
    }
  }

  return lines;
}

async function generateSingleGuidePdf(
  spec: BuiltInGuideSpec,
  regularBytes: Uint8Array,
  boldBytes: Uint8Array,
): Promise<{ pdfUrl: string; fileName: string; fileSize: number }> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  const regularFont = await pdfDoc.embedFont(regularBytes);
  const boldFont = await pdfDoc.embedFont(boldBytes);

  const pageWidth = 595.28; // A4
  const pageHeight = 841.89;
  const marginX = 48;
  const contentWidth = pageWidth - marginX * 2;
  const [r, g, b] = spec.accentRgb;

  let page: PDFPage = pdfDoc.addPage([pageWidth, pageHeight]);

  // 1. วาด Header Banner ด้านบนหน้าแรก
  page.drawRectangle({
    x: 0,
    y: pageHeight - 138,
    width: pageWidth,
    height: 138,
    color: rgb(0.06, 0.09, 0.22),
  });

  page.drawRectangle({
    x: 0,
    y: pageHeight - 142,
    width: pageWidth,
    height: 4,
    color: rgb(r, g, b),
  });

  // ป้ายหมวดหมู่บน Banner
  const roleLabel =
    spec.targetRole === "USER"
      ? "USER GUIDE • คู่มือสำหรับบุคลากรผู้ใช้งาน"
      : "ADMIN GUIDE • คู่มือสำหรับผู้ดูแลระบบ";

  page.drawText(roleLabel, {
    x: marginX,
    y: pageHeight - 40,
    size: 10,
    font: boldFont,
    color: rgb(0.4, 0.85, 0.95),
  });

  // ชื่อเอกสารบน Banner
  const titleLines = wrapTextByWidth(spec.title, boldFont, 16, contentWidth);
  let headerY = pageHeight - 66;
  for (const line of titleLines) {
    page.drawText(line, {
      x: marginX,
      y: headerY,
      size: 16,
      font: boldFont,
      color: rgb(1, 1, 1),
    });
    headerY -= 22;
  }

  page.drawText(`${spec.subtitle}  |  เวอร์ชัน ${spec.version}`, {
    x: marginX,
    y: pageHeight - 122,
    size: 10,
    font: regularFont,
    color: rgb(0.8, 0.86, 0.98),
  });

  let cursorY = pageHeight - 172;

  // กล่องเกริ่นนำ
  const descLines = wrapTextByWidth(
    spec.description,
    regularFont,
    11,
    contentWidth - 28,
  );
  const introBoxHeight = descLines.length * 17 + 22;

  page.drawRectangle({
    x: marginX,
    y: cursorY - introBoxHeight + 12,
    width: contentWidth,
    height: introBoxHeight,
    color: rgb(0.96, 0.97, 0.99),
    borderColor: rgb(0.85, 0.88, 0.94),
    borderWidth: 1,
  });

  let introTextY = cursorY - 6;
  for (const line of descLines) {
    page.drawText(line, {
      x: marginX + 14,
      y: introTextY,
      size: 11,
      font: regularFont,
      color: rgb(0.2, 0.25, 0.35),
    });
    introTextY -= 17;
  }

  cursorY -= introBoxHeight + 18;

  // วาดหัวข้อและขั้นตอนแต่ละส่วน
  for (const section of spec.sections) {
    if (cursorY < 140) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      cursorY = pageHeight - 56;
    }

    // แถบหัวข้อ Section
    page.drawRectangle({
      x: marginX,
      y: cursorY - 6,
      width: 4,
      height: 18,
      color: rgb(r, g, b),
    });

    page.drawText(section.heading, {
      x: marginX + 12,
      y: cursorY - 2,
      size: 13,
      font: boldFont,
      color: rgb(0.08, 0.12, 0.24),
    });

    cursorY -= 24;

    // ขั้นตอนย่อย
    for (let idx = 0; idx < section.steps.length; idx++) {
      const stepText = `${idx + 1}. ${section.steps[idx]}`;
      const wrappedStep = wrapTextByWidth(
        stepText,
        regularFont,
        11,
        contentWidth - 16,
      );

      if (cursorY - wrappedStep.length * 17 < 80) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        cursorY = pageHeight - 56;
      }

      for (const line of wrappedStep) {
        page.drawText(line, {
          x: marginX + 12,
          y: cursorY,
          size: 11,
          font: regularFont,
          color: rgb(0.18, 0.22, 0.3),
        });
        cursorY -= 17;
      }
      cursorY -= 4;
    }

    // กล่องคำแนะนำเพิ่มเติม (Tip)
    if (section.tip) {
      const tipLines = wrapTextByWidth(
        `คำแนะนำ: ${section.tip}`,
        regularFont,
        10,
        contentWidth - 28,
      );
      const tipHeight = tipLines.length * 15 + 16;

      if (cursorY - tipHeight < 70) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        cursorY = pageHeight - 56;
      }

      page.drawRectangle({
        x: marginX + 10,
        y: cursorY - tipHeight + 10,
        width: contentWidth - 10,
        height: tipHeight,
        color: rgb(0.94, 0.98, 0.96),
        borderColor: rgb(0.7, 0.9, 0.82),
        borderWidth: 0.8,
      });

      let tipY = cursorY - 5;
      for (const line of tipLines) {
        page.drawText(line, {
          x: marginX + 20,
          y: tipY,
          size: 10,
          font: regularFont,
          color: rgb(0.06, 0.42, 0.3),
        });
        tipY -= 15;
      }

      cursorY -= tipHeight + 14;
    } else {
      cursorY -= 10;
    }
  }

  // ใส่ Footer และเลขหน้าทุกหน้า
  const pages = pdfDoc.getPages();
  pages.forEach((p, idx) => {
    p.drawLine({
      start: { x: marginX, y: 42 },
      end: { x: pageWidth - marginX, y: 42 },
      thickness: 0.6,
      color: rgb(0.85, 0.87, 0.92),
    });

    p.drawText(
      "เอกสารคู่มือระบบบริหารจัดการและจองห้องประชุมออนไลน์ • โรงพยาบาลยางตลาด",
      {
        x: marginX,
        y: 28,
        size: 9,
        font: regularFont,
        color: rgb(0.45, 0.5, 0.58),
      },
    );

    p.drawText(`หน้า ${idx + 1} / ${pages.length}`, {
      x: pageWidth - marginX - 45,
      y: 28,
      size: 9,
      font: boldFont,
      color: rgb(0.35, 0.4, 0.5),
    });
  });

  await fs.mkdir(GUIDES_DIR, { recursive: true });
  const outputPath = path.join(GUIDES_DIR, spec.fileSlug);
  const pdfBytes = await pdfDoc.save();
  await fs.writeFile(outputPath, pdfBytes);

  return {
    pdfUrl: `/uploads/guides/${spec.fileSlug}`,
    fileName: spec.fileSlug,
    fileSize: pdfBytes.byteLength,
  };
}

/**
 * สร้างคู่มือเริ่มต้น (User Guide + Admin Guide) ลงฐานข้อมูลพร้อมไฟล์ PDF จริง
 */
export async function generateAndSeedDefaultGuides(forceRecreate = false) {
  const existingCount = await prisma.meetingGuide.count();
  if (existingCount > 0 && !forceRecreate) {
    return prisma.meetingGuide.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
  }

  const { regularBytes, boldBytes } = await ensureThaiFonts();

  for (const spec of BUILT_IN_GUIDES) {
    const existingBySlug = await prisma.meetingGuide.findFirst({
      where: { pdfUrl: `/uploads/guides/${spec.fileSlug}` },
    });

    if (existingBySlug && !forceRecreate) continue;

    const generated = await generateSingleGuidePdf(
      spec,
      regularBytes,
      boldBytes,
    );

    if (existingBySlug) {
      await prisma.meetingGuide.update({
        where: { id: existingBySlug.id },
        data: {
          title: spec.title,
          description: spec.description,
          targetRole: spec.targetRole,
          version: spec.version,
          pdfUrl: generated.pdfUrl,
          fileName: generated.fileName,
          fileSize: generated.fileSize,
          sortOrder: spec.sortOrder,
          isActive: true,
        },
      });
    } else {
      await prisma.meetingGuide.create({
        data: {
          title: spec.title,
          description: spec.description,
          targetRole: spec.targetRole,
          version: spec.version,
          pdfUrl: generated.pdfUrl,
          fileName: generated.fileName,
          fileSize: generated.fileSize,
          sortOrder: spec.sortOrder,
          isActive: true,
        },
      });
    }
  }

  return prisma.meetingGuide.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}
