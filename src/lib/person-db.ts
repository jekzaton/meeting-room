import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export type PersonDbConnection = Awaited<
  ReturnType<typeof mysql.createConnection>
>;

export interface PersonDbConnectionInput {
  host?: string;
  port?: number;
  database?: string;
  user?: string;
  password?: string;
}

export interface ResyncResultSummary {
  resource: string;
  totalFetched: number;
  created: number;
  updated: number;
  skipped: number;
}

export async function createPersonDbConnection(
  input?: PersonDbConnectionInput,
): Promise<PersonDbConnection> {
  const host = (
    input?.host ||
    process.env.PERSON_DB_HOST ||
    "172.16.101.34"
  ).trim();
  const port = Number(input?.port || process.env.PERSON_DB_PORT || 3306);
  const database = (
    input?.database ||
    process.env.PERSON_DB_NAME ||
    "person_yth_db"
  ).trim();
  const user = (input?.user || process.env.PERSON_DB_USER || "").trim();
  const password =
    input?.password !== undefined && input.password !== ""
      ? input.password
      : process.env.PERSON_DB_PASSWORD || "";

  if (!host || !database || !user) {
    throw new Error(
      "กรุณาระบุ Host, Database และ Username ของ Server 172.16.101.34 (หรือตั้งค่า PERSON_DB_* ใน .env)",
    );
  }

  return mysql.createConnection({
    host,
    port,
    database,
    user,
    password,
    connectTimeout: 8000,
  });
}

// =========================================================
// 1. Resync แผนก (tbl_department -> departments: dep_id, dep_name, dep_phone)
// =========================================================
export async function resyncDepartmentsFromPersonDb(
  conn: PersonDbConnection,
): Promise<ResyncResultSummary> {
  const [rows] = await conn.execute(
    "SELECT dep_id, dep_name, dep_phone FROM tbl_department ORDER BY dep_id ASC",
  );
  const list = Array.isArray(rows)
    ? (rows as { dep_id: number; dep_name: string; dep_phone: string | null }[])
    : [];

  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const row of list) {
    const depId = Number(row.dep_id);
    const depName = String(row.dep_name || "")
      .trim()
      .replace(/\s+/g, " ");
    const depPhone = row.dep_phone ? String(row.dep_phone).trim() : null;

    if (!depId || !depName) {
      skipped++;
      continue;
    }

    // ตรวจสอบว่ามีชื่อแผนกนี้ซ้ำอยู่ที่ dep_id อื่นหรือไม่
    const nameConflict = await prisma.department.findFirst({
      where: {
        dep_name: depName,
        dep_id: { not: depId },
      },
    });
    if (nameConflict) {
      skipped++;
      continue;
    }

    const existing = await prisma.department.findUnique({
      where: { dep_id: depId },
    });

    if (existing) {
      await prisma.department.update({
        where: { dep_id: depId },
        data: {
          dep_name: depName,
          dep_phone: depPhone,
        },
      });
      updated++;
    } else {
      await prisma.department.create({
        data: {
          dep_id: depId,
          dep_name: depName,
          dep_phone: depPhone,
          isActive: true,
        },
      });
      created++;
    }
  }

  return {
    resource: "departments",
    totalFetched: list.length,
    created,
    updated,
    skipped,
  };
}

// =========================================================
// 3. Resync ตำแหน่ง (tbl_position -> positions: ps_id, ps_name)
// =========================================================
export async function resyncPositionsFromPersonDb(
  conn: PersonDbConnection,
): Promise<ResyncResultSummary> {
  const [rows] = await conn.execute(
    "SELECT ps_id, ps_name FROM tbl_position ORDER BY ps_id ASC",
  );
  const list = Array.isArray(rows)
    ? (rows as { ps_id: number; ps_name: string }[])
    : [];

  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const row of list) {
    const psId = Number(row.ps_id);
    const psName = String(row.ps_name || "")
      .trim()
      .replace(/\s+/g, " ");

    if (!psId || !psName) {
      skipped++;
      continue;
    }

    // ป้องกันกรณีชื่อตำแหน่งซ้ำอยู่ที่ ps_id อื่น
    const nameConflict = await prisma.position.findFirst({
      where: {
        ps_name: psName,
        ps_id: { not: psId },
      },
    });
    if (nameConflict) {
      skipped++;
      continue;
    }

    const existing = await prisma.position.findUnique({
      where: { ps_id: psId },
    });

    if (existing) {
      await prisma.position.update({
        where: { ps_id: psId },
        data: { ps_name: psName },
      });
      updated++;
    } else {
      await prisma.position.create({
        data: {
          ps_id: psId,
          ps_name: psName,
          isActive: true,
        },
      });
      created++;
    }
  }

  return {
    resource: "positions",
    totalFetched: list.length,
    created,
    updated,
    skipped,
  };
}

// =========================================================
// 4. Resync ผู้ใช้งาน (tbl_account -> users)
// ดึง ac_cid, ac_password, ac_pname, ac_fname, ac_lname, ac_phone_number, dep_id, ps_id
// และตั้งค่า username = ac_cid พร้อมป้องกัน ac_cid ซ้ำกัน
// =========================================================
export async function resyncAccountsFromPersonDb(
  conn: PersonDbConnection,
  fallbackPassword = "user1234",
): Promise<ResyncResultSummary> {
  // ซิงค์ตารางแผนกและตำแหน่งให้เป็นปัจจุบันก่อน เพื่อไม่ให้ติด Foreign Key (dep_id / ps_id)
  await resyncDepartmentsFromPersonDb(conn);
  await resyncPositionsFromPersonDb(conn);

  const [rows] = await conn.execute(`
    SELECT
      a.*,
      d.dep_name,
      p.ps_name
    FROM tbl_account a
    LEFT JOIN tbl_department d ON a.dep_id = d.dep_id
    LEFT JOIN tbl_position p ON a.ps_id = p.ps_id
    ORDER BY a.ac_id ASC
  `);

  const list = Array.isArray(rows) ? (rows as Record<string, unknown>[]) : [];

  // โหลดรายการ dep_id และ ps_id ที่มีอยู่จริงในระบบเพื่อตรวจสอบความปลอดภัย
  const [validDepts, validPositions] = await Promise.all([
    prisma.department.findMany({ select: { dep_id: true, dep_name: true } }),
    prisma.position.findMany({ select: { ps_id: true, ps_name: true } }),
  ]);
  const deptMap = new Map(validDepts.map((d) => [d.dep_id, d.dep_name]));
  const posMap = new Map(validPositions.map((p) => [p.ps_id, p.ps_name]));

  const fallbackHash = await bcrypt.hash(fallbackPassword, 10);
  const seenCidsInBatch = new Set<string>();

  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const row of list) {
    const rawCid = String(row.ac_cid || "")
      .trim()
      .replace(/\s+/g, "");
    const pname = String(row.ac_pname || "").trim();
    const fname = String(row.ac_fname || "").trim();
    const lname = String(row.ac_lname || "").trim();
    const fullName = `${pname}${fname} ${lname}`.trim();

    // ต้องมี ac_cid และชื่อ-นามสกุล และห้าม ac_cid ซ้ำกันในรอบซิงค์
    if (!rawCid || !fullName || seenCidsInBatch.has(rawCid)) {
      skipped++;
      continue;
    }
    seenCidsInBatch.add(rawCid);

    const rawPhone = String(
      row.ac_phone_number ?? row.ac_phone_num ?? "",
    ).trim();
    const acPhoneNumber = rawPhone ? rawPhone.slice(0, 20) : null;

    const rawDepId =
      row.dep_id !== null && row.dep_id !== undefined
        ? Number(row.dep_id)
        : null;
    const depId = rawDepId && deptMap.has(rawDepId) ? rawDepId : null;

    const rawPsId =
      row.ps_id !== null && row.ps_id !== undefined ? Number(row.ps_id) : null;
    const psId = rawPsId && posMap.has(rawPsId) ? rawPsId : null;

    const providerId = row.provider_id ? String(row.provider_id).trim() : null;
    const cleanEmail = row.ac_email ? String(row.ac_email).trim() : null;
    const isActive = Number(row.ac_active ?? 1) === 1;

    const positionLabel =
      (psId ? posMap.get(psId) : null) ||
      (row.ps_name ? String(row.ps_name).trim() : null);
    const departmentLabel =
      (depId ? deptMap.get(depId) : null) ||
      (row.dep_name ? String(row.dep_name).trim() : null) ||
      "โรงพยาบาลยางตลาด";

    // จัดการรหัสผ่านจาก ac_password (รองรับทั้ง bcrypt $2a$/$2b$/$2y$ และรหัสตั้งต้น)
    const rawPass = String(row.ac_password || "").trim();
    let passwordHash: string | null = null;
    if (rawPass.startsWith("$2")) {
      passwordHash = rawPass.replace(/^\$2y\$/, "$2b$");
    } else if (
      rawPass.length > 0 &&
      rawPass.length < 60 &&
      !/^[a-f0-9]{32}$/i.test(rawPass)
    ) {
      passwordHash = await bcrypt.hash(rawPass, 10);
    } else {
      passwordHash = fallbackHash;
    }

    // ค้นหาจาก ac_cid หรือ username (= ac_cid)
    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ ac_cid: rawCid }, { username: rawCid }],
      },
    });

    if (existing) {
      await prisma.user.update({
        where: { id: existing.id },
        data: {
          ac_cid: rawCid,
          username: rawCid, // username = ac_cid เสมอ
          ...(passwordHash ? { passwordHash } : {}),
          ac_pname: pname || null,
          ac_fname: fname || null,
          ac_lname: lname || null,
          fullName,
          ac_phone_number: acPhoneNumber,
          ...(cleanEmail ? { email: cleanEmail } : {}),
          dep_id: depId,
          ps_id: psId,
          position: positionLabel,
          hcode: "10968",
          hnameTh: departmentLabel,
          ...(providerId ? { providerId } : {}),
          isActive,
        },
      });
      updated++;
    } else {
      // ป้องกัน providerId ชนกับบัญชีอื่นก่อนสร้างใหม่
      let safeProviderId = providerId;
      if (safeProviderId) {
        const provConflict = await prisma.user.findUnique({
          where: { providerId: safeProviderId },
        });
        if (provConflict) safeProviderId = null;
      }

      await prisma.user.create({
        data: {
          ac_cid: rawCid,
          username: rawCid, // username = ac_cid
          passwordHash,
          providerId: safeProviderId,
          ac_pname: pname || null,
          ac_fname: fname || null,
          ac_lname: lname || null,
          fullName,
          ac_phone_number: acPhoneNumber,
          email: cleanEmail,
          dep_id: depId,
          ps_id: psId,
          position: positionLabel,
          hcode: "10968",
          hnameTh: departmentLabel,
          authType: safeProviderId ? "PROVIDER_ID" : "LOCAL",
          role: "USER",
          isActive,
        },
      });
      created++;
    }
  }

  return {
    resource: "users",
    totalFetched: list.length,
    created,
    updated,
    skipped,
  };
}
