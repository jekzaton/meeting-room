import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { z } from "zod";

const createAccountSchema = z.object({
  targetTable: z.enum(["ADMIN", "USER"]),
  ac_cid: z
    .string()
    .trim()
    .regex(/^\d{13}$/, "กรุณาระบุเลขบัตรประชาชน (ac_cid) เป็นตัวเลข 13 หลัก")
    .optional()
    .or(z.literal("")),
  username: z.string().optional(),
  password: z.string().min(6, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"),
  ac_pname: z.string().optional().nullable(),
  ac_fname: z.string().optional().nullable(),
  ac_lname: z.string().optional().nullable(),
  fullName: z.string().optional(),
  ac_phone_number: z.string().max(20).optional().nullable(),
  email: z.string().email("รูปแบบอีเมลไม่ถูกต้อง").optional().or(z.literal("")),
  dep_id: z.coerce.number().int().positive().optional().nullable(),
  ps_id: z.coerce.number().int().positive().optional().nullable(),
  isActive: z.boolean().optional(),
});

function isAdminSession(session: unknown): boolean {
  const s = session as { user?: { accountTable?: string } } | null;
  return s?.user?.accountTable === "ADMIN";
}

export async function GET() {
  const session = await auth();
  if (!isAdminSession(session)) {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 },
    );
  }

  const [admins, users] = await Promise.all([
    prisma.adminAccount.findMany({
      select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.user.findMany({
      select: {
        id: true,
        ac_cid: true,
        username: true,
        providerId: true,
        ac_pname: true,
        ac_fname: true,
        ac_lname: true,
        fullName: true,
        ac_phone_number: true,
        email: true,
        dep_id: true,
        department: {
          select: { dep_id: true, dep_name: true, dep_phone: true },
        },
        ps_id: true,
        positionRef: { select: { ps_id: true, ps_name: true } },
        position: true,
        hcode: true,
        hnameTh: true,
        authType: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { bookings: true } },
      },
      orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  return NextResponse.json({ admins, users });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!isAdminSession(session)) {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 },
    );
  }

  try {
    const body = await req.json();
    const parsed = createAccountSchema.parse(body);
    const passwordHash = await bcrypt.hash(parsed.password, 10);
    const cleanEmail = parsed.email?.trim() || null;

    if (parsed.targetTable === "ADMIN") {
      const cleanUsername = (parsed.username || "").trim().toLowerCase();
      const cleanFullName = (parsed.fullName || "").trim();
      if (cleanUsername.length < 3) {
        return NextResponse.json(
          { error: "กรุณาระบุ Username อย่างน้อย 3 ตัวอักษร" },
          { status: 400 },
        );
      }
      if (cleanFullName.length < 2) {
        return NextResponse.json(
          { error: "กรุณาระบุชื่อ-นามสกุลผู้ดูแลระบบ" },
          { status: 400 },
        );
      }

      const createdAdmin = await prisma.adminAccount.create({
        data: {
          username: cleanUsername,
          passwordHash,
          fullName: cleanFullName,
          email: cleanEmail,
          role: "ADMIN",
          isActive: parsed.isActive ?? true,
        },
        select: {
          id: true,
          username: true,
          fullName: true,
          email: true,
          role: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      return NextResponse.json(
        { accountTable: "ADMIN", record: createdAdmin },
        { status: 201 },
      );
    }

    // ==================== USER (ใช้ ac_cid และ username = ac_cid) ====================
    const cleanCid = (parsed.ac_cid || "").trim();
    if (!/^\d{13}$/.test(cleanCid)) {
      return NextResponse.json(
        { error: "กรุณาระบุเลขบัตรประชาชน (ac_cid) 13 หลัก" },
        { status: 400 },
      );
    }

    const pname = parsed.ac_pname?.trim() || "";
    const fname = parsed.ac_fname?.trim() || "";
    const lname = parsed.ac_lname?.trim() || "";
    if (!fname || !lname) {
      return NextResponse.json(
        { error: "กรุณาระบุชื่อจริง (ac_fname) และนามสกุล (ac_lname)" },
        { status: 400 },
      );
    }

    // ตรวจสอบ ac_cid ห้ามซ้ำในระบบ
    const duplicateCid = await prisma.user.findFirst({
      where: {
        OR: [{ ac_cid: cleanCid }, { username: cleanCid }],
      },
    });
    if (duplicateCid) {
      return NextResponse.json(
        {
          error: `เลขบัตรประชาชน (ac_cid) "${cleanCid}" มีอยู่ในระบบแล้ว (${duplicateCid.fullName}) ไม่สามารถเพิ่มซ้ำได้`,
        },
        { status: 409 },
      );
    }

    const [dept, pos] = await Promise.all([
      parsed.dep_id
        ? prisma.department.findUnique({ where: { dep_id: parsed.dep_id } })
        : Promise.resolve(null),
      parsed.ps_id
        ? prisma.position.findUnique({ where: { ps_id: parsed.ps_id } })
        : Promise.resolve(null),
    ]);

    const fullName = `${pname}${fname} ${lname}`.trim();

    const createdUser = await prisma.user.create({
      data: {
        ac_cid: cleanCid,
        username: cleanCid, // username = ac_cid
        passwordHash,
        ac_pname: pname || null,
        ac_fname: fname,
        ac_lname: lname,
        fullName,
        ac_phone_number: parsed.ac_phone_number?.trim() || null,
        email: cleanEmail,
        dep_id: dept?.dep_id ?? null,
        ps_id: pos?.ps_id ?? null,
        position: pos?.ps_name ?? null,
        hcode: "10968",
        hnameTh: dept?.dep_name ?? "โรงพยาบาลยางตลาด",
        authType: "LOCAL",
        role: "USER",
        isActive: parsed.isActive ?? true,
      },
      select: {
        id: true,
        ac_cid: true,
        username: true,
        providerId: true,
        ac_pname: true,
        ac_fname: true,
        ac_lname: true,
        fullName: true,
        ac_phone_number: true,
        email: true,
        dep_id: true,
        department: {
          select: { dep_id: true, dep_name: true, dep_phone: true },
        },
        ps_id: true,
        positionRef: { select: { ps_id: true, ps_name: true } },
        position: true,
        hcode: true,
        hnameTh: true,
        authType: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { bookings: true } },
      },
    });

    return NextResponse.json(
      { accountTable: "USER", record: createdUser },
      { status: 201 },
    );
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
        { error: "เลขบัตรประชาชน (ac_cid) หรือ Username นี้มีอยู่ในระบบแล้ว" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "ไม่สามารถสร้างบัญชีผู้ใช้งานได้" },
      { status: 400 },
    );
  }
}
