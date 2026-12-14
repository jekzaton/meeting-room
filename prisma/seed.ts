import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "node:fs/promises";
import path from "node:path";

const prisma = new PrismaClient();

// ตัวช่วยสร้างวันและเวลาอ้างอิงจาก "วันนี้" (อัปเดตวันอัตโนมัติไม่ว่าจะรันวันไหน)
function relativeDateTime(dayOffset: number, hour: number, minute = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d;
}

// สร้างไฟล์รูปภาพตัวอย่างห้องประชุมลง public/uploads/rooms/ เพื่อให้ทดสอบแกลเลอรี & ลบไฟล์จริงได้ทันที
async function generateSampleRoomImages() {
  const uploadDir = path.join(process.cwd(), "public", "uploads", "rooms");
  await fs.mkdir(uploadDir, { recursive: true });

  const imagePresets = [
    {
      file: "seed-rm101-main.svg",
      code: "RM-101",
      title: "ห้องประชุมสุพรรณิการ์ (มุมกว้าง)",
      c1: "#312e81",
      c2: "#7c3aed",
    },
    {
      file: "seed-rm101-stage.svg",
      code: "RM-101",
      title: "เวทีหลักและจอ LED Wall 4K",
      c1: "#4338ca",
      c2: "#0891b2",
    },
    {
      file: "seed-rm101-sound.svg",
      code: "RM-101",
      title: "ระบบควบคุมแสงสีเสียง",
      c1: "#1e1b4b",
      c2: "#6d28d9",
    },
    {
      file: "seed-rm102-main.svg",
      code: "RM-102",
      title: "ห้องประชุมราชพฤกษ์ (โต๊ะตัว U)",
      c1: "#0284c7",
      c2: "#2563eb",
    },
    {
      file: "seed-rm102-conf.svg",
      code: "RM-102",
      title: "ชุดกล้อง Video Conference",
      c1: "#0369a1",
      c2: "#0d9488",
    },
    {
      file: "seed-rm201-main.svg",
      code: "RM-201",
      title: "ห้องประชุมชัยพฤกษ์ Telemedicine",
      c1: "#059669",
      c2: "#0891b2",
    },
    {
      file: "seed-rm201-screen.svg",
      code: "RM-201",
      title: "จอเชื่อมโยงเครือข่าย สสจ.",
      c1: "#047857",
      c2: "#0284c7",
    },
    {
      file: "seed-rm202-main.svg",
      code: "RM-202",
      title: "ห้องประชุมกัลปพฤกษ์ (ศูนย์ HA)",
      c1: "#d97706",
      c2: "#e11d48",
    },
    {
      file: "seed-rm202-board.svg",
      code: "RM-202",
      title: "กระดานระดมสมองทีมคุณภาพ",
      c1: "#ea580c",
      c2: "#db2777",
    },
    {
      file: "seed-rm301-main.svg",
      code: "RM-301",
      title: "ห้องอบรมคอมพิวเตอร์และสารสนเทศ",
      c1: "#1d4ed8",
      c2: "#06b6d4",
    },
    {
      file: "seed-rm301-lab.svg",
      code: "RM-301",
      title: "เครื่องคอมพิวเตอร์ฝึกปฏิบัติ HIS",
      c1: "#1e40af",
      c2: "#4f46e5",
    },
    {
      file: "seed-rm302-main.svg",
      code: "RM-302",
      title: "ห้องประชุมลีลาวดี (อาคาร IPD)",
      c1: "#334155",
      c2: "#0f172a",
    },
    {
      file: "seed-rm401-main.svg",
      code: "RM-401",
      title: "ห้องประชุมพุทธรักษา (กลุ่มการพยาบาล)",
      c1: "#be185d",
      c2: "#7e22ce",
    },
    {
      file: "seed-rm401-sub.svg",
      code: "RM-401",
      title: "มุมจัดเลี้ยงรับรองวิทยากร",
      c1: "#9d174d",
      c2: "#4338ca",
    },
    {
      file: "seed-rm402-main.svg",
      code: "RM-402",
      title: "ห้องประชุมอินทนิล (เวชกรรมสังคม)",
      c1: "#0f766e",
      c2: "#15803d",
    },
    {
      file: "seed-rm402-sub.svg",
      code: "RM-402",
      title: "พื้นที่ประชุมวางแผนออกหน่วย",
      c1: "#115e59",
      c2: "#0369a1",
    },
  ];

  for (const img of imagePresets) {
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="720" viewBox="0 0 1200 720">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${img.c1}"/>
      <stop offset="100%" stop-color="${img.c2}"/>
    </linearGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="720" fill="url(#bg)"/>
  <rect width="1200" height="720" fill="url(#grid)"/>
  <circle cx="980" cy="140" r="220" fill="rgba(255,255,255,0.08)"/>
  <circle cx="200" cy="600" r="260" fill="rgba(0,0,0,0.18)"/>
  <rect x="80" y="80" width="160" height="48" rx="24" fill="rgba(255,255,255,0.18)"/>
  <text x="160" y="111" font-family="sans-serif" font-size="22" font-weight="bold" fill="#ffffff" text-anchor="middle">${img.code}</text>
  <text x="80" y="540" font-family="sans-serif" font-size="44" font-weight="bold" fill="#ffffff">${img.title}</text>
  <text x="80" y="595" font-family="sans-serif" font-size="24" fill="rgba(255,255,255,0.82)">Smart Meeting Room • โรงพยาบาลยางตลาด</text>
</svg>`;
    await fs.writeFile(path.join(uploadDir, img.file), svgContent, "utf8");
  }
}

async function main() {
  console.log(
    "🚀 เริ่มต้นสร้างข้อมูลจำลองชุดใหญ่สำหรับระบบ Smart Meeting Room โรงพยาบาลยางตลาด...",
  );

  await generateSampleRoomImages();
  console.log(
    "🖼️  สร้างไฟล์รูปภาพตัวอย่างห้องประชุม 16 รูปใน public/uploads/rooms/ เรียบร้อย",
  );

  const adminPasswordHash = await bcrypt.hash("admin1234", 10);
  const userPasswordHash = await bcrypt.hash("user1234", 10);

  // =========================================================
  // 1. บัญชีผู้ดูแลระบบ (admin_accounts) - 4 บัญชี
  // =========================================================
  const adminsData = [
    {
      username: "admin",
      fullName: "Ton Thanatnin (Super Admin)",
      email: "admin@yth.go.th",
    },
    {
      username: "it.admin",
      fullName: "ผู้ดูแลระบบ ศูนย์คอมพิวเตอร์ รพ.ยางตลาด",
      email: "it.admin@yth.go.th",
    },
    {
      username: "saraban.admin",
      fullName: "เจ้าหน้าที่งานบริหารทั่วไป (ดูแลห้องประชุม)",
      email: "general@yth.go.th",
    },
    {
      username: "ha.admin",
      fullName: "ผู้ประสานงานศูนย์พัฒนาคุณภาพ (HA)",
      email: "ha.admin@yth.go.th",
    },
  ];

  for (const adm of adminsData) {
    await prisma.adminAccount.upsert({
      where: { username: adm.username },
      update: { fullName: adm.fullName, email: adm.email, isActive: true },
      create: {
        username: adm.username,
        passwordHash: adminPasswordHash,
        fullName: adm.fullName,
        email: adm.email,
        role: "ADMIN",
        isActive: true,
      },
    });
  }

  // =========================================================
  // 2. บัญชีผู้ใช้งาน / บุคลากร (users) - 15 บัญชี
  // =========================================================
  const usersData = [
    // --- LOCAL USERS (8 บัญชี) ---
    {
      username: "somchai",
      providerId: null,
      hashCid: null,
      fullName: "นพ.สมชาย ใจดี",
      email: "somchai.j@yth.go.th",
      position: "นายแพทย์ชำนาญการพิเศษ (รองผู้อำนวยการฝ่ายการแพทย์)",
      hcode: "10968",
      hnameTh: "โรงพยาบาลยางตลาด",
      authType: "LOCAL" as const,
      isActive: true,
    },
    {
      username: "supaporn",
      providerId: null,
      hashCid: null,
      fullName: "พว.สุภาพร รักษาดี",
      email: "supaporn.r@yth.go.th",
      position: "พยาบาลวิชาชีพชำนาญการพิเศษ (หัวหน้ากลุ่มการพยาบาล)",
      hcode: "10968",
      hnameTh: "โรงพยาบาลยางตลาด",
      authType: "LOCAL" as const,
      isActive: true,
    },
    {
      username: "thanakorn",
      providerId: null,
      hashCid: null,
      fullName: "ภก.ธนกร เภสัชกิจ",
      email: "thanakorn.p@yth.go.th",
      position: "เภสัชกรชำนาญการ",
      hcode: "10968",
      hnameTh: "โรงพยาบาลยางตลาด",
      authType: "LOCAL" as const,
      isActive: true,
    },
    {
      username: "nattawut",
      providerId: null,
      hashCid: null,
      fullName: "นายณัฐวุฒิ เทคโนสารสนเทศ",
      email: "nattawut.it@yth.go.th",
      position: "นักวิชาการคอมพิวเตอร์ปฏิบัติการ",
      hcode: "10968",
      hnameTh: "โรงพยาบาลยางตลาด",
      authType: "LOCAL" as const,
      isActive: true,
    },
    {
      username: "kanokwan",
      providerId: null,
      hashCid: null,
      fullName: "ทนพญ.กนกวรรณ ตรวจวิเคราะห์",
      email: "kanokwan.lab@yth.go.th",
      position: "นักเทคนิคการแพทย์ชำนาญการ",
      hcode: "10968",
      hnameTh: "โรงพยาบาลยางตลาด",
      authType: "LOCAL" as const,
      isActive: true,
    },
    {
      username: "prasert",
      providerId: null,
      hashCid: null,
      fullName: "นายประเสริฐ บริหารงานทั่วไป",
      email: "prasert.adm@yth.go.th",
      position: "นักจัดการงานทั่วไปชำนาญการ",
      hcode: "10968",
      hnameTh: "โรงพยาบาลยางตลาด",
      authType: "LOCAL" as const,
      isActive: true,
    },
    {
      username: "wanida",
      providerId: null,
      hashCid: null,
      fullName: "นางวนิดา โภชนาการดี",
      email: "wanida.nut@yth.go.th",
      position: "นักโภชนาการชำนาญการ",
      hcode: "10968",
      hnameTh: "โรงพยาบาลยางตลาด",
      authType: "LOCAL" as const,
      isActive: true,
    },
    {
      username: "inactive.test",
      providerId: null,
      hashCid: null,
      fullName: "นายทดสอบ บัญชีระงับสิทธิ์",
      email: "inactive@yth.go.th",
      position: "เจ้าหน้าที่ชั่วคราว (ทดสอบสถานะระงับสิทธิ์)",
      hcode: "10968",
      hnameTh: "โรงพยาบาลยางตลาด",
      authType: "LOCAL" as const,
      isActive: false,
    },

    // --- PROVIDER ID USERS (7 บัญชี) ---
    {
      username: null,
      providerId: "PROV-YTH-90001",
      hashCid: "hash_cid_yth_90001_sample",
      fullName: "พญ.กมลวรรณ สว่างจิต",
      email: "kamonwan.s@moph.go.th",
      position: "นายแพทย์ปฏิบัติการ (กลุ่มงานเวชศาสตร์ฉุกเฉิน)",
      hcode: "10968",
      hnameTh: "โรงพยาบาลยางตลาด",
      authType: "PROVIDER_ID" as const,
      isActive: true,
    },
    {
      username: null,
      providerId: "PROV-YTH-90002",
      hashCid: "hash_cid_yth_90002_sample",
      fullName: "นางสาวปิยะธิดา พัฒนาคุณภาพ",
      email: "piyathida.ha@moph.go.th",
      position: "นักวิชาการสาธารณสุขชำนาญการ (ศูนย์ HA)",
      hcode: "10968",
      hnameTh: "โรงพยาบาลยางตลาด",
      authType: "PROVIDER_ID" as const,
      isActive: true,
    },
    {
      username: null,
      providerId: "PROV-YTH-90003",
      hashCid: "hash_cid_yth_90003_sample",
      fullName: "นายวีระพล เวชสถิติ",
      email: "weerapol.med@moph.go.th",
      position: "เจ้าพนักงานเวชสถิติชำนาญงาน",
      hcode: "10968",
      hnameTh: "โรงพยาบาลยางตลาด",
      authType: "PROVIDER_ID" as const,
      isActive: true,
    },
    {
      username: null,
      providerId: "PROV-YTH-90004",
      hashCid: "hash_cid_yth_90004_sample",
      fullName: "ทพ.ภัทรพล ทันตกรรมชุมชน",
      email: "pattarapol.den@moph.go.th",
      position: "ทันตแพทย์ชำนาญการ",
      hcode: "10968",
      hnameTh: "โรงพยาบาลยางตลาด",
      authType: "PROVIDER_ID" as const,
      isActive: true,
    },
    {
      username: null,
      providerId: "PROV-YTH-90005",
      hashCid: "hash_cid_yth_90005_sample",
      fullName: "กภ.ศิริพร กายภาพบำบัด",
      email: "siriporn.pt@moph.go.th",
      position: "นักกายภาพบำบัดปฏิบัติการ",
      hcode: "10968",
      hnameTh: "โรงพยาบาลยางตลาด",
      authType: "PROVIDER_ID" as const,
      isActive: true,
    },
    {
      username: null,
      providerId: "PROV-YTH-90006",
      hashCid: "hash_cid_yth_90006_sample",
      fullName: "พว.ชุติมา ห้องคลอดคุณภาพ",
      email: "chutima.lr@moph.go.th",
      position: "พยาบาลวิชาชีพชำนาญการ",
      hcode: "10968",
      hnameTh: "โรงพยาบาลยางตลาด",
      authType: "PROVIDER_ID" as const,
      isActive: true,
    },
    {
      username: null,
      providerId: "PROV-YTH-90007",
      hashCid: "hash_cid_yth_90007_sample",
      fullName: "นายเกรียงไกร เวชกรรมสังคม",
      email: "kriangkrai.pcu@moph.go.th",
      position: "นักวิชาการสาธารณสุขปฏิบัติการ",
      hcode: "10968",
      hnameTh: "โรงพยาบาลยางตลาด",
      authType: "PROVIDER_ID" as const,
      isActive: true,
    },
  ];

  const userList: { id: string; fullName: string }[] = [];
  for (const u of usersData) {
    if (u.username) {
      const saved = await prisma.user.upsert({
        where: { username: u.username },
        update: {
          fullName: u.fullName,
          position: u.position,
          isActive: u.isActive,
        },
        create: {
          username: u.username,
          passwordHash: userPasswordHash,
          fullName: u.fullName,
          email: u.email,
          position: u.position,
          hcode: u.hcode,
          hnameTh: u.hnameTh,
          authType: u.authType,
          role: "USER",
          isActive: u.isActive,
        },
      });
      userList.push({ id: saved.id, fullName: saved.fullName });
    } else if (u.providerId) {
      const saved = await prisma.user.upsert({
        where: { providerId: u.providerId },
        update: {
          fullName: u.fullName,
          position: u.position,
          isActive: u.isActive,
        },
        create: {
          providerId: u.providerId,
          hashCid: u.hashCid,
          fullName: u.fullName,
          email: u.email,
          position: u.position,
          hcode: u.hcode,
          hnameTh: u.hnameTh,
          authType: u.authType,
          role: "USER",
          isActive: u.isActive,
        },
      });
      userList.push({ id: saved.id, fullName: saved.fullName });
    }
  }

  // =========================================================
  // 3. ห้องประชุม (rooms) - 8 ห้อง พร้อมรูปภาพแกลเลอรีครบทุกห้อง
  // =========================================================
  const roomsData = [
    {
      code: "RM-101",
      name: "ห้องประชุมสุพรรณิการ์ (หอประชุมใหญ่)",
      capacity: 150,
      location: "อาคารอำนวยการ ชั้น 4",
      description:
        "รองรับการประชุมวิชาการและมหกรรมคุณภาพขนาดใหญ่ เวทีมาตรฐาน จอ LED Wall 4K และระบบเสียงรอบทิศทาง",
      images: [
        "/uploads/rooms/seed-rm101-main.svg",
        "/uploads/rooms/seed-rm101-stage.svg",
        "/uploads/rooms/seed-rm101-sound.svg",
      ],
      colorTheme: "from-indigo-600 via-violet-600 to-purple-600",
      status: "AVAILABLE" as const,
    },
    {
      code: "RM-102",
      name: "ห้องประชุมราชพฤกษ์ (ห้องประชุม กกบ.)",
      capacity: 45,
      location: "อาคารอำนวยการ ชั้น 3",
      description:
        "ห้องประชุมคณะกรรมการบริหารโรงพยาบาล โต๊ะรูปตัวยู พร้อมระบบ Video Conference และไมค์ประชุมตั้งโต๊ะ",
      images: [
        "/uploads/rooms/seed-rm102-main.svg",
        "/uploads/rooms/seed-rm102-conf.svg",
      ],
      colorTheme: "from-cyan-500 via-sky-500 to-blue-600",
      status: "AVAILABLE" as const,
    },
    {
      code: "RM-201",
      name: "ห้องประชุมชัยพฤกษ์ (Telemedicine)",
      capacity: 25,
      location: "อาคารผู้ป่วยนอก (OPD) ชั้น 2",
      description:
        "ห้องประชุมทางไกลเชื่อมโยงเครือข่ายสาธารณสุข สสจ.กาฬสินธุ์ รพ.ศูนย์ และ รพ.สต. ในเครือข่าย",
      images: [
        "/uploads/rooms/seed-rm201-main.svg",
        "/uploads/rooms/seed-rm201-screen.svg",
      ],
      colorTheme: "from-emerald-500 via-teal-500 to-cyan-600",
      status: "AVAILABLE" as const,
    },
    {
      code: "RM-202",
      name: "ห้องประชุมกัลปพฤกษ์ (ศูนย์ HA)",
      capacity: 20,
      location: "อาคารสนับสนุนบริการ ชั้น 2",
      description:
        "ห้องประชุมกลุ่มย่อยสำหรับทีมพัฒนาคุณภาพโรงพยาบาล (PCT / ENV / IC / RM / IM)",
      images: [
        "/uploads/rooms/seed-rm202-main.svg",
        "/uploads/rooms/seed-rm202-board.svg",
      ],
      colorTheme: "from-amber-500 via-orange-500 to-rose-500",
      status: "AVAILABLE" as const,
    },
    {
      code: "RM-301",
      name: "ห้องอบรมคอมพิวเตอร์และสารสนเทศ",
      capacity: 32,
      location: "อาคารศูนย์เทคโนโลยีสารสนเทศ ชั้น 1",
      description:
        "ห้องอบรมเชิงปฏิบัติการระบบ HIS / HOSxP และความมั่นคงปลอดภัยไซเบอร์ พร้อมเครื่องคอมพิวเตอร์ 30 ชุด",
      images: [
        "/uploads/rooms/seed-rm301-main.svg",
        "/uploads/rooms/seed-rm301-lab.svg",
      ],
      colorTheme: "from-blue-600 via-indigo-600 to-cyan-500",
      status: "AVAILABLE" as const,
    },
    {
      code: "RM-302",
      name: "ห้องประชุมลีลาวดี (อาคารผู้ป่วยใน)",
      capacity: 15,
      location: "อาคารผู้ป่วยใน (IPD) ชั้น 3",
      description:
        "อยู่ระหว่างปรับปรุงระบบปรับอากาศและติดตั้งจอ Smart Interactive Board ชุดใหม่",
      images: ["/uploads/rooms/seed-rm302-main.svg"],
      colorTheme: "from-slate-600 via-slate-700 to-slate-800",
      status: "MAINTENANCE" as const,
    },
    {
      code: "RM-401",
      name: "ห้องประชุมพุทธรักษา (กลุ่มการพยาบาล)",
      capacity: 35,
      location: "อาคารเฉลิมพระเกียรติ ชั้น 3",
      description:
        "ห้องประชุมวิชาการทางการพยาบาล การนิเทศทางคลินิก และฝึกอบรมเชิงปฏิบัติการ",
      images: [
        "/uploads/rooms/seed-rm401-main.svg",
        "/uploads/rooms/seed-rm401-sub.svg",
      ],
      colorTheme: "from-rose-500 via-pink-600 to-purple-600",
      status: "AVAILABLE" as const,
    },
    {
      code: "RM-402",
      name: "ห้องประชุมอินทนิล (เวชกรรมสังคม)",
      capacity: 24,
      location: "อาคารเวชกรรมสังคมและปฐมภูมิ ชั้น 2",
      description:
        "ห้องประชุมวางแผนงานอนามัยชุมชน คัดกรองโรคเรื้อรัง และประสานงาน อสม.",
      images: [
        "/uploads/rooms/seed-rm402-main.svg",
        "/uploads/rooms/seed-rm402-sub.svg",
      ],
      colorTheme: "from-emerald-500 via-teal-500 to-cyan-600",
      status: "AVAILABLE" as const,
    },
  ];

  const roomMap: Record<string, string> = {};
  for (const r of roomsData) {
    const saved = await prisma.room.upsert({
      where: { code: r.code },
      update: {
        name: r.name,
        capacity: r.capacity,
        location: r.location,
        description: r.description,
        images: r.images,
        colorTheme: r.colorTheme,
        status: r.status,
      },
      create: r,
    });
    roomMap[r.code] = saved.id;
  }

  // =========================================================
  // 4. อุปกรณ์โสตทัศนูปกรณ์ (equipment) - 12 รายการ
  // =========================================================
  const equipmentsData = [
    {
      code: "EQ-001",
      name: "ชุดประชุมทางไกล Video Conference 4K",
      category: "ภาพและเสียง",
      totalQty: 4,
    },
    {
      code: "EQ-002",
      name: "โน้ตบุ๊กนำเสนองาน (Presentation Laptop)",
      category: "คอมพิวเตอร์",
      totalQty: 8,
    },
    {
      code: "EQ-003",
      name: "ชุดไมโครโฟนไร้สาย (คู่)",
      category: "ระบบเสียง",
      totalQty: 6,
    },
    {
      code: "EQ-004",
      name: "โปรเจคเตอร์เลเซอร์ความสว่างสูง",
      category: "ภาพและเสียง",
      totalQty: 4,
    },
    {
      code: "EQ-005",
      name: "จอ Smart Interactive Board 75 นิ้ว",
      category: "ภาพและเสียง",
      totalQty: 3,
    },
    {
      code: "EQ-006",
      name: "ชุดบันทึกวิดีโอและถ่ายทอดสด (Live Stream)",
      category: "สื่อโสตฯ",
      totalQty: 2,
    },
    {
      code: "EQ-007",
      name: "Pointer รีโมทเปลี่ยนสไลด์ไร้สาย",
      category: "อุปกรณ์เสริม",
      totalQty: 10,
    },
    {
      code: "EQ-008",
      name: "ชุดเครื่องเสียงเคลื่อนที่ (Portable PA)",
      category: "ระบบเสียง",
      totalQty: 3,
    },
    {
      code: "EQ-009",
      name: "กล้องเว็บแคมมุมกว้างพร้อมไมค์ตัดเสียงรบกวน",
      category: "ภาพและเสียง",
      totalQty: 5,
    },
    {
      code: "EQ-010",
      name: "ชุดกระจายสัญญาณอินเทอร์เน็ต Wi-Fi เคลื่อนที่",
      category: "เครือข่าย",
      totalQty: 3,
    },
    {
      code: "EQ-011",
      name: "แท่นบรรยายและไมค์ก้านคอห่าน (Podium)",
      category: "ระบบเสียง",
      totalQty: 2,
    },
    {
      code: "EQ-012",
      name: "เครื่องบันทึกเสียงการประชุมดิจิทัล",
      category: "ระบบเสียง",
      totalQty: 4,
    },
  ];

  const eqMap: Record<string, string> = {};
  for (const eq of equipmentsData) {
    const saved = await prisma.equipment.upsert({
      where: { code: eq.code },
      update: {
        name: eq.name,
        category: eq.category,
        totalQty: eq.totalQty,
        status: "ACTIVE",
      },
      create: { ...eq, status: "ACTIVE" },
    });
    eqMap[eq.code] = saved.id;
  }

  // =========================================================
  // 5. ล้างรายการจองเก่าและสร้างใหม่ 45 รายการ (กระจายทั้งเดือน & ครบทุกสถานะ)
  // =========================================================
  await prisma.bookingEquipment.deleteMany({});
  await prisma.booking.deleteMany({});

  const now = new Date();
  const liveStart1 = new Date(now.getTime() - 40 * 60 * 1000);
  const liveEnd1 = new Date(now.getTime() + 80 * 60 * 1000);

  const liveStart2 = new Date(now.getTime() - 25 * 60 * 1000);
  const liveEnd2 = new Date(now.getTime() + 65 * 60 * 1000);

  const bookingsSeed: {
    title: string;
    description: string;
    startTime: Date;
    endTime: Date;
    attendees: number;
    status: "APPROVED" | "PENDING" | "REJECTED" | "CANCELLED";
    userIdx: number;
    department: string;
    roomCode: string;
    equipments: string[];
  }[] = [
    // ================= วันนี้ (Day 0) - รวม 2 ห้องที่กำลังประชุมอยู่ตอนนี้ =================
    {
      title: "ประชุมคณะกรรมการบริหารโรงพยาบาลยางตลาด (กกบ.) ประจำเดือน",
      description:
        "ติดตามตัวชี้วัด Service Plan, งบประมาณไตรมาสปัจจุบัน และแผนพัฒนาบริการผู้ป่วยนอก",
      startTime: liveStart1,
      endTime: liveEnd1,
      attendees: 38,
      status: "APPROVED",
      userIdx: 0,
      department: "กลุ่มงานบริหารทั่วไป / องค์กรแพทย์",
      roomCode: "RM-102",
      equipments: ["EQ-001", "EQ-002", "EQ-003", "EQ-012"],
    },
    {
      title: "ประชุมซักซ้อมทีมนำทางคลินิก (PCT) เตรียมรับรองมาตรฐาน HA",
      description: "ทบทวนตัวชี้วัดคุณภาพรายโรคและการบริหารความเสี่ยงทางคลินิก",
      startTime: liveStart2,
      endTime: liveEnd2,
      attendees: 18,
      status: "APPROVED",
      userIdx: 9,
      department: "ศูนย์พัฒนาคุณภาพ (HA)",
      roomCode: "RM-202",
      equipments: ["EQ-005", "EQ-007"],
    },
    {
      title:
        "ขอใช้ห้องประชุมวางแผนจัดกิจกรรมรณรงค์ล้างมือป้องกันการติดเชื้อ (IC)",
      description: "เตรียมความพร้อมจัดนิทรรศการให้ความรู้บุคลากรและญาติผู้ป่วย",
      startTime: relativeDateTime(0, 14, 0),
      endTime: relativeDateTime(0, 16, 30),
      attendees: 25,
      status: "PENDING",
      userIdx: 1,
      department: "กลุ่มการพยาบาล / งาน IC",
      roomCode: "RM-401",
      equipments: ["EQ-002", "EQ-003"],
    },
    {
      title: "ประชุมเตรียมความพร้อมเชื่อมโยงข้อมูล Health ID & Provider ID",
      description: "ทดสอบระบบยืนยันตัวตนบุคลากรสาธารณสุขและ API โรงพยาบาล",
      startTime: relativeDateTime(0, 15, 0),
      endTime: relativeDateTime(0, 16, 30),
      attendees: 15,
      status: "PENDING",
      userIdx: 3,
      department: "ศูนย์เทคโนโลยีสารสนเทศและคอมพิวเตอร์",
      roomCode: "RM-301",
      equipments: ["EQ-002", "EQ-005"],
    },

    // ================= วันพรุ่งนี้ (+1 วัน) =================
    {
      title:
        "ประชุมวิชาการเภสัชกรรมคลินิกและการเฝ้าระวังอาการไม่พึงประสงค์จากการใช้ยา",
      description:
        "แลกเปลี่ยนเรียนรู้กรณีศึกษาผู้ป่วยโรคเรื้อรัง (NCDs) ร่วมกับเครือข่าย รพ.สต.",
      startTime: relativeDateTime(1, 9, 0),
      endTime: relativeDateTime(1, 12, 0),
      attendees: 65,
      status: "APPROVED",
      userIdx: 2,
      department: "กลุ่มงานเภสัชกรรมและคุ้มครองผู้บริโภค",
      roomCode: "RM-101",
      equipments: ["EQ-001", "EQ-003", "EQ-004", "EQ-011"],
    },
    {
      title: "อบรมเชิงปฏิบัติการการใช้งานระบบ Smart Meeting Room & Provider ID",
      description: "แนะนำขั้นตอนการจองห้องประชุมออนไลน์และการตรวจสอบสถานะ",
      startTime: relativeDateTime(1, 13, 30),
      endTime: relativeDateTime(1, 16, 0),
      attendees: 30,
      status: "APPROVED",
      userIdx: 3,
      department: "ศูนย์เทคโนโลยีสารสนเทศและคอมพิวเตอร์",
      roomCode: "RM-301",
      equipments: ["EQ-002", "EQ-005", "EQ-007"],
    },
    {
      title: "ประชุมทีมสหวิชาชีพดูแลผู้ป่วยหลอดเลือดสมอง (Stroke Fast Track)",
      description:
        "ทบทวนระยะเวลา Door-to-Needle Time และการส่งต่อผู้ป่วยฉุกเฉิน",
      startTime: relativeDateTime(1, 10, 0),
      endTime: relativeDateTime(1, 12, 0),
      attendees: 20,
      status: "PENDING",
      userIdx: 8,
      department: "กลุ่มงานเวชศาสตร์ฉุกเฉิน",
      roomCode: "RM-201",
      equipments: ["EQ-001", "EQ-009"],
    },
    {
      title:
        "ขอใช้ห้องประชุมวางแผนตรวจคัดกรองสุขภาพกลุ่มเสี่ยงโรคเบาหวาน-ความดัน",
      description: "ประสานแผนการออกหน่วยร่วมกับทีมสหวิชาชีพและ อสม.",
      startTime: relativeDateTime(1, 13, 30),
      endTime: relativeDateTime(1, 15, 30),
      attendees: 20,
      status: "PENDING",
      userIdx: 14,
      department: "กลุ่มงานเวชกรรมสังคม",
      roomCode: "RM-402",
      equipments: ["EQ-002"],
    },

    // ================= +2 วัน =================
    {
      title: "ประชุมเครือข่ายบริการปฐมภูมิ (CUP ยางตลาด) ครั้งที่ 4/2569",
      description: "ประสานแผนการออกหน่วยคัดกรองสุขภาพร่วมกับ ผอ.รพ.สต. ทุกแห่ง",
      startTime: relativeDateTime(2, 9, 0),
      endTime: relativeDateTime(2, 12, 30),
      attendees: 110,
      status: "APPROVED",
      userIdx: 0,
      department: "กลุ่มงานเวชปฏิบัติครอบครัวและชุมชน",
      roomCode: "RM-101",
      equipments: ["EQ-001", "EQ-003", "EQ-004", "EQ-006", "EQ-011"],
    },
    {
      title: "ประชุมทบทวนคุณภาพเวชระเบียนและการให้รหัสโรค ICD-10",
      description:
        "ตรวจสอบความสมบูรณ์ของเวชระเบียนผู้ป่วยในก่อนส่งเบิกชดเชยค่าบริการ",
      startTime: relativeDateTime(2, 13, 30),
      endTime: relativeDateTime(2, 16, 0),
      attendees: 16,
      status: "PENDING",
      userIdx: 10,
      department: "งานเวชระเบียนและสถิติ",
      roomCode: "RM-202",
      equipments: ["EQ-002", "EQ-007"],
    },
    {
      title: "ประชุมคณะกรรมการห้องปฏิบัติการทางการแพทย์และธนาคารเลือด",
      description: "ประเมินคุณภาพการตรวจวิเคราะห์ทางห้องปฏิบัติการ (EQA)",
      startTime: relativeDateTime(2, 9, 30),
      endTime: relativeDateTime(2, 11, 30),
      attendees: 18,
      status: "APPROVED",
      userIdx: 4,
      department: "กลุ่มงานเทคนิคการแพทย์",
      roomCode: "RM-102",
      equipments: ["EQ-002"],
    },

    // ================= +3 วัน =================
    {
      title: "ประชุมคณะกรรมการสิ่งแวดล้อมและความปลอดภัย (ENV) ประจำเดือน",
      description:
        "ตรวจประเมินความปลอดภัยอัคคีภัย ระบบไฟฟ้าสำรอง และจัดการขยะติดเชื้อ",
      startTime: relativeDateTime(3, 9, 30),
      endTime: relativeDateTime(3, 11, 30),
      attendees: 25,
      status: "APPROVED",
      userIdx: 5,
      department: "คณะกรรมการ ENV & ความปลอดภัย",
      roomCode: "RM-102",
      equipments: ["EQ-002", "EQ-003"],
    },
    {
      title: "ประชุม Telemedicine ปรึกษาเคสผู้ป่วยเฉพาะทางร่วมกับ รพ.กาฬสินธุ์",
      description: "ประชุมทางไกลผ่านระบบ MOPH Telehealth",
      startTime: relativeDateTime(3, 14, 0),
      endTime: relativeDateTime(3, 16, 0),
      attendees: 12,
      status: "APPROVED",
      userIdx: 8,
      department: "กลุ่มงานอายุรกรรม",
      roomCode: "RM-201",
      equipments: ["EQ-001", "EQ-005"],
    },
    {
      title: "ประชุมวิชาการการดูแลมารดาและทารกแรกเกิด (MCH Board)",
      description: "ทบทวนแนวทางการดูแลหญิงตั้งครรภ์กลุ่มเสี่ยงสูง",
      startTime: relativeDateTime(3, 13, 0),
      endTime: relativeDateTime(3, 16, 0),
      attendees: 30,
      status: "PENDING",
      userIdx: 13,
      department: "กลุ่มการพยาบาล / งานห้องคลอด",
      roomCode: "RM-401",
      equipments: ["EQ-002", "EQ-003", "EQ-007"],
    },

    // ================= +4 วัน =================
    {
      title: "ซ้อมแผนอพยพหนีไฟและรับมืออุบัติภัยหมู่ (Tabletop Exercise)",
      description: "ซักซ้อมบทบาทหน้าที่ทีมบัญชาการเหตุการณ์และจุดคัดแยกผู้ป่วย",
      startTime: relativeDateTime(4, 9, 0),
      endTime: relativeDateTime(4, 15, 30),
      attendees: 120,
      status: "PENDING",
      userIdx: 1,
      department: "คณะกรรมการบริหารความเสี่ยงและภัยพิบัติ",
      roomCode: "RM-101",
      equipments: ["EQ-003", "EQ-004", "EQ-008", "EQ-011"],
    },
    {
      title: "ประชุมจัดทำแผนจัดซื้อจัดจ้างยาและเวชภัณฑ์มิใช่ยา ไตรมาสหน้า",
      description: "พิจารณารายการยาจำเป็นและบริหารคงคลังเวชภัณฑ์",
      startTime: relativeDateTime(4, 13, 30),
      endTime: relativeDateTime(4, 16, 0),
      attendees: 14,
      status: "APPROVED",
      userIdx: 2,
      department: "กลุ่มงานเภสัชกรรม",
      roomCode: "RM-202",
      equipments: ["EQ-002"],
    },

    // ================= +5 วัน =================
    {
      title:
        "อบรมการใช้งานระบบฐานข้อมูลและ Security Awareness สำหรับบุคลากรใหม่",
      description:
        "แนวทางปฏิบัติตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA) และ พ.ร.บ. คอมพิวเตอร์ฯ",
      startTime: relativeDateTime(5, 9, 0),
      endTime: relativeDateTime(5, 12, 0),
      attendees: 28,
      status: "APPROVED",
      userIdx: 3,
      department: "ศูนย์เทคโนโลยีสารสนเทศและคอมพิวเตอร์",
      roomCode: "RM-301",
      equipments: ["EQ-002", "EQ-005", "EQ-007"],
    },
    {
      title: "ประชุมพัฒนาระบบบริการทันตกรรมในโรงเรียนและชุมชน",
      description: "วางแผนออกตรวจสุขภาพช่องปากนักเรียนในเขตอำเภอยางตลาด",
      startTime: relativeDateTime(5, 13, 30),
      endTime: relativeDateTime(5, 15, 30),
      attendees: 18,
      status: "PENDING",
      userIdx: 11,
      department: "กลุ่มงานทันตกรรม",
      roomCode: "RM-402",
      equipments: ["EQ-002"],
    },

    // ================= +6 ถึง +18 วัน (กระจายเต็มปฏิทิน) =================
    {
      title: "ประชุมคณะกรรมการพัฒนาบุคลากรและการศึกษาต่อเนื่อง (HRD)",
      description: "พิจารณาแผนฝึกอบรมและทุนศึกษาต่อของบุคลากรสายวิชาชีพ",
      startTime: relativeDateTime(6, 10, 0),
      endTime: relativeDateTime(6, 12, 0),
      attendees: 24,
      status: "PENDING",
      userIdx: 5,
      department: "กลุ่มงานบริหารทั่วไป / ทรัพยากรบุคคล",
      roomCode: "RM-102",
      equipments: ["EQ-002", "EQ-003"],
    },
    {
      title: "ขอใช้ห้องประชุมจัดกิจกรรมชมรมผู้สูงอายุสุขภาพดี",
      description:
        "บรรยายให้ความรู้เรื่องโภชนาการและการออกกำลังกายในผู้สูงอายุ",
      startTime: relativeDateTime(7, 9, 0),
      endTime: relativeDateTime(7, 12, 0),
      attendees: 85,
      status: "PENDING",
      userIdx: 6,
      department: "งานโภชนศาสตร์ / เวชกรรมสังคม",
      roomCode: "RM-101",
      equipments: ["EQ-003", "EQ-004", "EQ-008"],
    },
    {
      title:
        "ประชุมพัฒนาแนวทางฟื้นฟูสมรรถภาพผู้ป่วยระยะกลาง (Intermediate Care)",
      description: "ประสานงานทีมกายภาพบำบัดและเยี่ยมบ้านต่อเนื่อง",
      startTime: relativeDateTime(7, 13, 30),
      endTime: relativeDateTime(7, 16, 0),
      attendees: 20,
      status: "APPROVED",
      userIdx: 12,
      department: "กลุ่มงานเวชกรรมฟื้นฟู",
      roomCode: "RM-402",
      equipments: ["EQ-002", "EQ-007"],
    },
    {
      title:
        "ประชุมติดตามตัวชี้วัดงานประกันสุขภาพและสิทธิการรักษา (UCS / OFC / SSS)",
      description: "สรุปผลการส่งข้อมูล 43 แฟ้ม และแนวทางลดการติด C",
      startTime: relativeDateTime(8, 9, 0),
      endTime: relativeDateTime(8, 12, 0),
      attendees: 22,
      status: "APPROVED",
      userIdx: 10,
      department: "กลุ่มงานประกันสุขภาพ",
      roomCode: "RM-201",
      equipments: ["EQ-001", "EQ-002"],
    },
    {
      title: "ประชุมวิชาการพยาบาลผู้ป่วยวิกฤตและฉุกเฉิน",
      description:
        "ฟื้นฟูทักษะการช่วยฟื้นคืนชีพขั้นสูง (ACLS) สำหรับพยาบาลวิชาชีพ",
      startTime: relativeDateTime(9, 8, 30),
      endTime: relativeDateTime(9, 16, 0),
      attendees: 35,
      status: "APPROVED",
      userIdx: 1,
      department: "กลุ่มการพยาบาล",
      roomCode: "RM-401",
      equipments: ["EQ-002", "EQ-003", "EQ-006"],
    },
    {
      title: "มหกรรมคุณภาพโรงพยาบาลยางตลาด (HA Quality Day 2569)",
      description:
        "นำเสนอผลงานวิชาการ CQI / R2R และนวัตกรรมบริการสุขภาพของทุกหน่วยงาน",
      startTime: relativeDateTime(10, 8, 30),
      endTime: relativeDateTime(10, 16, 30),
      attendees: 140,
      status: "APPROVED",
      userIdx: 9,
      department: "ศูนย์พัฒนาคุณภาพ (HA) โรงพยาบาลยางตลาด",
      roomCode: "RM-101",
      equipments: ["EQ-001", "EQ-003", "EQ-004", "EQ-006", "EQ-007", "EQ-011"],
    },
    {
      title: "ประชุมวางแผนปรับปรุงระบบเครือข่าย Wi-Fi และ Server ประจำปี",
      description: "สำรวจจุดอับสัญญาณในอาคารผู้ป่วยนอกและหอผู้ป่วยใน",
      startTime: relativeDateTime(11, 13, 30),
      endTime: relativeDateTime(11, 15, 30),
      attendees: 14,
      status: "PENDING",
      userIdx: 3,
      department: "ศูนย์เทคโนโลยีสารสนเทศและคอมพิวเตอร์",
      roomCode: "RM-301",
      equipments: ["EQ-005", "EQ-010"],
    },
    {
      title: "ประชุมคณะกรรมการโภชนบำบัดและมาตรฐานอาหารผู้ป่วยเฉพาะโรค",
      description: "กำหนดรายการอาหารเฉพาะโรคสำหรับผู้ป่วยไตเรื้อรังและเบาหวาน",
      startTime: relativeDateTime(12, 10, 0),
      endTime: relativeDateTime(12, 12, 0),
      attendees: 16,
      status: "PENDING",
      userIdx: 6,
      department: "งานโภชนศาสตร์",
      roomCode: "RM-202",
      equipments: ["EQ-002"],
    },
    {
      title: "ประชุมทางไกลติดตามสถานการณ์โรคติดต่อทางเดินหายใจระดับเขต",
      description: "รับฟังนโยบายและแนวทางเฝ้าระวังโรคระบาดจาก สสจ.กาฬสินธุ์",
      startTime: relativeDateTime(13, 9, 30),
      endTime: relativeDateTime(13, 12, 0),
      attendees: 20,
      status: "APPROVED",
      userIdx: 14,
      department: "งานระบาดวิทยาและควบคุมโรค",
      roomCode: "RM-201",
      equipments: ["EQ-001", "EQ-009"],
    },
    {
      title: "ประชุมทบทวนแผนยุทธศาสตร์และแผนเงินบำรุงโรงพยาบาลยางตลาด",
      description: "จัดทำคำของบประมาณลงทุนครุภัณฑ์ทางการแพทย์",
      startTime: relativeDateTime(14, 9, 0),
      endTime: relativeDateTime(14, 15, 0),
      attendees: 42,
      status: "APPROVED",
      userIdx: 0,
      department: "กลุ่มงานยุทธศาสตร์และแผนงานโครงการ",
      roomCode: "RM-102",
      equipments: ["EQ-002", "EQ-003", "EQ-012"],
    },
    {
      title: "อบรมเชิงปฏิบัติการการใช้งานระบบเบิกจ่ายตรงสวัสดิการข้าราชการ",
      description: "ซักซ้อมความเข้าใจเจ้าหน้าที่การเงินและห้องบัตร",
      startTime: relativeDateTime(15, 13, 30),
      endTime: relativeDateTime(15, 16, 0),
      attendees: 25,
      status: "PENDING",
      userIdx: 5,
      department: "กลุ่มงานประกันสุขภาพและจัดเก็บรายได้",
      roomCode: "RM-301",
      equipments: ["EQ-002", "EQ-005"],
    },
    {
      title: "ขอใช้ห้องประชุมจัดกิจกรรมปฐมนิเทศนักศึกษาฝึกประสบการณ์วิชาชีพ",
      description:
        "แนะนำโครงสร้างองค์กร กฎระเบียบ และความปลอดภัยในการปฏิบัติงาน",
      startTime: relativeDateTime(17, 9, 0),
      endTime: relativeDateTime(17, 12, 0),
      attendees: 55,
      status: "PENDING",
      userIdx: 1,
      department: "กลุ่มการพยาบาล / ศูนย์การศึกษาต่อเนื่อง",
      roomCode: "RM-101",
      equipments: ["EQ-003", "EQ-004", "EQ-007"],
    },
    {
      title: "ประชุมทีมนำทางคลินิกศัลยกรรมและวิสัญญีพยาบาล",
      description:
        "ทบทวนมาตรฐานความปลอดภัยก่อนผ่าตัด (Surgical Safety Checklist)",
      startTime: relativeDateTime(18, 13, 30),
      endTime: relativeDateTime(18, 15, 30),
      attendees: 22,
      status: "APPROVED",
      userIdx: 8,
      department: "กลุ่มงานศัลยกรรมและห้องผ่าตัด",
      roomCode: "RM-401",
      equipments: ["EQ-002", "EQ-003"],
    },

    // ================= ย้อนหลัง (-1 ถึง -7 วัน) =================
    {
      title: "ประชุมสรุปผลการดำเนินงานรอบ 6 เดือนแรก ปีงบประมาณ 2569",
      description: "นำเสนอผลงานแต่ละกลุ่มภารกิจและแนวทางแก้ไขปัญหาอุปสรรค",
      startTime: relativeDateTime(-1, 9, 0),
      endTime: relativeDateTime(-1, 16, 0),
      attendees: 95,
      status: "APPROVED",
      userIdx: 0,
      department: "กลุ่มงานยุทธศาสตร์และแผนงานโครงการ",
      roomCode: "RM-101",
      equipments: ["EQ-003", "EQ-004", "EQ-011"],
    },
    {
      title: "ประชุมทบทวนอุบัติการณ์ความคลาดเคลื่อนทางยา (Medication Error)",
      description:
        "วิเคราะห์สาเหตุรากเหง้า (RCA) และปรับปรุงระบบจ่ายยาผู้ป่วยใน",
      startTime: relativeDateTime(-2, 13, 30),
      endTime: relativeDateTime(-2, 15, 30),
      attendees: 16,
      status: "APPROVED",
      userIdx: 2,
      department: "คณะกรรมการเภสัชกรรมและการบำบัด (PTC)",
      roomCode: "RM-202",
      equipments: ["EQ-002"],
    },
    {
      title: "ประชุมหัวหน้าหอผู้ป่วยและหัวหน้างานการพยาบาล",
      description: "บริหารอัตรากำลังพยาบาลและมาตรฐานการดูแลผู้ป่วยวิกฤต",
      startTime: relativeDateTime(-3, 9, 30),
      endTime: relativeDateTime(-3, 12, 0),
      attendees: 32,
      status: "APPROVED",
      userIdx: 1,
      department: "กลุ่มการพยาบาล",
      roomCode: "RM-102",
      equipments: ["EQ-002", "EQ-003"],
    },
    {
      title: "อบรมเชิงปฏิบัติการสำรองข้อมูลและกู้คืนระบบฐานข้อมูล HIS",
      description: "ซ้อมแผนฉุกเฉินกรณีระบบเครือข่ายขัดข้อง (Downtime Plan)",
      startTime: relativeDateTime(-4, 13, 0),
      endTime: relativeDateTime(-4, 16, 0),
      attendees: 20,
      status: "APPROVED",
      userIdx: 3,
      department: "ศูนย์เทคโนโลยีสารสนเทศและคอมพิวเตอร์",
      roomCode: "RM-301",
      equipments: ["EQ-002", "EQ-005"],
    },
    {
      title: "ประชุมติดตามงานควบคุมคุณภาพห้องปฏิบัติการทางการแพทย์",
      description: "ทบทวนระยะเวลารอคอยผลตรวจทางห้องปฏิบัติการฉุกเฉิน (TAT)",
      startTime: relativeDateTime(-5, 10, 0),
      endTime: relativeDateTime(-5, 12, 0),
      attendees: 15,
      status: "APPROVED",
      userIdx: 4,
      department: "กลุ่มงานเทคนิคการแพทย์",
      roomCode: "RM-202",
      equipments: ["EQ-002"],
    },
    {
      title: "ประชุมเครือข่ายดูแลผู้ป่วยแบบประคับประคอง (Palliative Care)",
      description: "ประสานทีมเยี่ยมบ้านและอุปกรณ์ทางการแพทย์ยืม-คืน",
      startTime: relativeDateTime(-6, 9, 30),
      endTime: relativeDateTime(-6, 12, 0),
      attendees: 24,
      status: "APPROVED",
      userIdx: 14,
      department: "ศูนย์ดูแลต่อเนื่อง (COC)",
      roomCode: "RM-402",
      equipments: ["EQ-001", "EQ-002"],
    },

    // ================= สถานะ REJECTED (4 รายการ) & CANCELLED (4 รายการ) =================
    {
      title:
        "ขอใช้ห้องประชุมจัดเลี้ยงสังสรรค์ภายนอก (ไม่อนุมัติ - ผิดระเบียบการใช้สถานที่)",
      description: "ขอใช้พื้นที่จัดกิจกรรมสังสรรค์นอกเวลาราชการ",
      startTime: relativeDateTime(2, 17, 0),
      endTime: relativeDateTime(2, 20, 0),
      attendees: 30,
      status: "REJECTED",
      userIdx: 5,
      department: "หน่วยงานภายนอก",
      roomCode: "RM-102",
      equipments: [],
    },
    {
      title:
        "ขอใช้ห้องประชุมย่อยช่วงบ่าย (ไม่อนุมัติ - ซ้ำซ้อนกับกิจกรรมซ้อมแผน)",
      description: "ประชุมทีมย่อยงานพัสดุ",
      startTime: relativeDateTime(4, 13, 0),
      endTime: relativeDateTime(4, 15, 0),
      attendees: 10,
      status: "REJECTED",
      userIdx: 10,
      department: "กลุ่มงานบริหารทั่วไป",
      roomCode: "RM-201",
      equipments: [],
    },
    {
      title: "ขอใช้ห้องประชุมลีลาวดี (ไม่อนุมัติ - ห้องอยู่ระหว่างปิดปรับปรุง)",
      description: "ประชุมทีมย่อยหอผู้ป่วยในชาย",
      startTime: relativeDateTime(5, 10, 0),
      endTime: relativeDateTime(5, 12, 0),
      attendees: 12,
      status: "REJECTED",
      userIdx: 13,
      department: "หอผู้ป่วยในชาย",
      roomCode: "RM-302",
      equipments: [],
    },
    {
      title: "ขอใช้หอประชุมใหญ่จัดสัมมนาบริษัทเอกชน (ไม่อนุมัติ)",
      description: "ขอเช่าพื้นที่จัดอบรมตัวแทนจำหน่าย",
      startTime: relativeDateTime(8, 9, 0),
      endTime: relativeDateTime(8, 16, 0),
      attendees: 80,
      status: "REJECTED",
      userIdx: 5,
      department: "องค์กรเอกชนภายนอก",
      roomCode: "RM-101",
      equipments: [],
    },
    {
      title: "ประชุมเตรียมงานกีฬาสีสัมพันธ์ (ยกเลิก - เลื่อนกำหนดการ)",
      description: "ผู้จองขอยกเลิกเนื่องจากติดภารกิจออกหน่วยแพทย์เคลื่อนที่",
      startTime: relativeDateTime(3, 13, 0),
      endTime: relativeDateTime(3, 15, 0),
      attendees: 25,
      status: "CANCELLED",
      userIdx: 11,
      department: "ชมรมสร้างเสริมสุขภาพบุคลากร",
      roomCode: "RM-102",
      equipments: ["EQ-002"],
    },
    {
      title: "ประชุมซักซ้อมแนวทางเบิกจ่ายอุปกรณ์กายภาพ (ยกเลิกโดยผู้ขอใช้)",
      description: "เปลี่ยนรูปแบบเป็นการประชุมออนไลน์ผ่าน Zoom แทน",
      startTime: relativeDateTime(6, 14, 0),
      endTime: relativeDateTime(6, 15, 30),
      attendees: 12,
      status: "CANCELLED",
      userIdx: 12,
      department: "กลุ่มงานเวชกรรมฟื้นฟู",
      roomCode: "RM-202",
      equipments: [],
    },
    {
      title:
        "ประชุมทบทวนเมนูอาหารผู้ป่วยเฉพาะโรค (ยกเลิก - เลื่อนเป็นสัปดาห์หน้า)",
      description: "วิทยากรติดราชการต่างจังหวัด",
      startTime: relativeDateTime(1, 15, 30),
      endTime: relativeDateTime(1, 16, 30),
      attendees: 10,
      status: "CANCELLED",
      userIdx: 6,
      department: "งานโภชนศาสตร์",
      roomCode: "RM-202",
      equipments: [],
    },
    {
      title: "ประชุมคณะทำงานตรวจรับพัสดุครุภัณฑ์การแพทย์ (ยกเลิก)",
      description: "เลื่อนกำหนดส่งมอบสินค้า",
      startTime: relativeDateTime(-1, 13, 30),
      endTime: relativeDateTime(-1, 15, 0),
      attendees: 8,
      status: "CANCELLED",
      userIdx: 4,
      department: "งานพัสดุและซ่อมบำรุง",
      roomCode: "RM-201",
      equipments: [],
    },
  ];

  for (const b of bookingsSeed) {
    const user = userList[b.userIdx % userList.length];
    await prisma.booking.create({
      data: {
        title: b.title,
        description: b.description,
        startTime: b.startTime,
        endTime: b.endTime,
        attendees: b.attendees,
        status: b.status,
        bookedBy: user.fullName,
        department: b.department,
        roomId: roomMap[b.roomCode],
        userId: user.id,
        equipments:
          b.equipments.length > 0
            ? {
                create: b.equipments.map((code) => ({
                  equipmentId: eqMap[code],
                  quantity: 1,
                })),
              }
            : undefined,
      },
    });
  }

  console.log("✅ สร้างข้อมูลจำลองชุดใหญ่เสร็จสมบูรณ์!");
  console.log("   - รูปภาพห้องประชุม : 16 รูป (อยู่ใน public/uploads/rooms/)");
  console.log(
    "   - Admin (4 บัญชี) : admin / it.admin / saraban.admin / ha.admin (รหัส: admin1234)",
  );
  console.log(
    "   - User (15 บัญชี) : somchai / supaporn / thanakorn / nattawut ฯลฯ (รหัส: user1234) + Provider ID 7 ราย",
  );
  console.log("   - ห้องประชุม      : 8 ห้อง (พร้อมรูปภาพแกลเลอรีครบทุกห้อง)");
  console.log("   - อุปกรณ์โสตฯ     : 12 รายการ");
  console.log(
    `   - รายการจอง       : ${bookingsSeed.length} รายการ (ครบทุกสถานะ APPROVED / PENDING / REJECTED / CANCELLED)`,
  );
}

main()
  .catch((e) => {
    console.error("❌ เกิดข้อผิดพลาดในการ Seed ข้อมูล:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
