import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { z } from "zod";

const updateAccountSchema = z.object({
  accountTable: z.enum(["ADMIN", "USER"]),
  ac_cid: z
    .string()
    .trim()
    .regex(/^\d{13}$/, "กรุณาระบุเลขบัตรประชาชน (ac_cid) เป็นตัวเลข 13 หลัก")
    .optional(),
  username: z.string().optional(),
  password: z
    .string()
    .min(6, "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร")
    .optional()
    .or(z.literal("")),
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

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  const currentUser = session?.user as
    | { id?: string; accountTable?: string }
    | undefined;

  if (currentUser?.accountTable !== "ADMIN") {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 },
    );
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateAccountSchema.parse(body);

    if (
      parsed.accountTable === "ADMIN" &&
      id === currentUser.id &&
      parsed.isActive === false
    ) {
      return NextResponse.json(
        { error: "ไม่สามารถระงับสิทธิ์บัญชีของตัวคุณเองที่กำลังใช้งานอยู่ได้" },
        { status: 400 },
      );
    }

    const passwordHash =
      parsed.password && parsed.password.trim().length >= 6
        ? await bcrypt.hash(parsed.password.trim(), 10)
        : undefined;

    if (parsed.accountTable === "ADMIN") {
      const updatedAdmin = await prisma.adminAccount.update({
        where: { id },
        data: {
          ...(parsed.username !== undefined
            ? { username: parsed.username.trim().toLowerCase() }
            : {}),
          ...(passwordHash ? { passwordHash } : {}),
          ...(parsed.fullName !== undefined
            ? { fullName: parsed.fullName.trim() }
            : {}),
          ...(parsed.email !== undefined
            ? { email: parsed.email.trim() || null }
            : {}),
          ...(parsed.isActive !== undefined
            ? { isActive: parsed.isActive }
            : {}),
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

      return NextResponse.json({
        accountTable: "ADMIN",
        record: updatedAdmin,
      });
    }

    // ==================== USER ====================
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      return NextResponse.json(
        { error: "ไม่พบข้อมูลผู้ใช้งานที่ต้องการแก้ไข" },
        { status: 404 },
      );
    }

    const cleanCid =
      parsed.ac_cid !== undefined ? parsed.ac_cid.trim() : undefined;

    // ตรวจสอบ ac_cid ห้ามซ้ำกับบัญชีอื่นในระบบ
    if (cleanCid !== undefined) {
      const duplicateCid = await prisma.user.findFirst({
        where: {
          id: { not: id },
          OR: [{ ac_cid: cleanCid }, { username: cleanCid }],
        },
      });

      if (duplicateCid) {
        return NextResponse.json(
          {
            error: `เลขบัตรประชาชน (ac_cid) "${cleanCid}" ซ้ำกับผู้ใช้งาน "${duplicateCid.fullName}" ไม่สามารถแก้ไขเป็นเลขซ้ำได้`,
          },
          { status: 409 },
        );
      }
    }

    const nextPname =
      parsed.ac_pname !== undefined
        ? parsed.ac_pname?.trim() || ""
        : existingUser.ac_pname || "";
    const nextFname =
      parsed.ac_fname !== undefined
        ? parsed.ac_fname?.trim() || ""
        : existingUser.ac_fname || "";
    const nextLname =
      parsed.ac_lname !== undefined
        ? parsed.ac_lname?.trim() || ""
        : existingUser.ac_lname || "";

    const computedFullName =
      nextFname || nextLname
        ? `${nextPname}${nextFname} ${nextLname}`.trim()
        : parsed.fullName?.trim() || existingUser.fullName;

    const [dept, pos] = await Promise.all([
      parsed.dep_id !== undefined
        ? parsed.dep_id
          ? prisma.department.findUnique({ where: { dep_id: parsed.dep_id } })
          : Promise.resolve(null)
        : Promise.resolve(undefined),
      parsed.ps_id !== undefined
        ? parsed.ps_id
          ? prisma.position.findUnique({ where: { ps_id: parsed.ps_id } })
          : Promise.resolve(null)
        : Promise.resolve(undefined),
    ]);

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        ...(cleanCid !== undefined
          ? { ac_cid: cleanCid, username: cleanCid } // username = ac_cid
          : {}),
        ...(passwordHash ? { passwordHash } : {}),
        ...(parsed.ac_pname !== undefined
          ? { ac_pname: nextPname || null }
          : {}),
        ...(parsed.ac_fname !== undefined
          ? { ac_fname: nextFname || null }
          : {}),
        ...(parsed.ac_lname !== undefined
          ? { ac_lname: nextLname || null }
          : {}),
        fullName: computedFullName,
        ...(parsed.ac_phone_number !== undefined
          ? { ac_phone_number: parsed.ac_phone_number?.trim() || null }
          : {}),
        ...(parsed.email !== undefined
          ? { email: parsed.email.trim() || null }
          : {}),
        ...(dept !== undefined
          ? {
              dep_id: dept?.dep_id ?? null,
              hnameTh: dept?.dep_name ?? "โรงพยาบาลยางตลาด",
            }
          : {}),
        ...(pos !== undefined
          ? {
              ps_id: pos?.ps_id ?? null,
              position: pos?.ps_name ?? null,
            }
          : {}),
        ...(parsed.isActive !== undefined ? { isActive: parsed.isActive } : {}),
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

    return NextResponse.json({ accountTable: "USER", record: updatedUser });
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
        {
          error: "เลขบัตรประชาชน (ac_cid) หรือ Username ซ้ำกับบัญชีอื่นในระบบ",
        },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "ไม่สามารถอัปเดตข้อมูลบัญชีได้" },
      { status: 400 },
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  const currentUser = session?.user as
    | { id?: string; accountTable?: string }
    | undefined;

  if (currentUser?.accountTable !== "ADMIN") {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 },
    );
  }

  try {
    const { id } = await context.params;
    const { searchParams } = new URL(req.url);
    const accountTable = searchParams.get("table") || "USER";

    if (accountTable === "ADMIN" && id === currentUser.id) {
      return NextResponse.json(
        {
          error: "ไม่สามารถลบบัญชีผู้ดูแลระบบของตัวคุณเองที่กำลังใช้งานอยู่ได้",
        },
        { status: 400 },
      );
    }

    if (accountTable === "ADMIN") {
      await prisma.adminAccount.delete({ where: { id } });
    } else {
      await prisma.user.delete({ where: { id } });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "ไม่สามารถลบบัญชีผู้ใช้งานได้" },
      { status: 400 },
    );
  }
}
