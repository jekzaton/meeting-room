import { AdminRole, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminAccounts = [
    {
      username: "admin",
      fullName: "ต้นไม้ คับ",
      passwordPlain: "Admin@1234", // เปลี่ยนเป็นรหัสผ่านที่ต้องการใช้งานจริง
      role: AdminRole.ADMIN,
      isActive: true,
    },
    {
      username: "adminit",
      fullName: "ผู้ดูแลระบบ",
      passwordPlain: "Admin@1234", // เปลี่ยนเป็นรหัสผ่านที่ต้องการใช้งานจริง
      role: AdminRole.ADMIN,
      isActive: true,
    },
  ];

  for (const admin of adminAccounts) {
    const passwordHash = await bcrypt.hash(admin.passwordPlain, 12);

    await prisma.adminAccount.upsert({
      where: { username: admin.username },
      update: {
        fullName: admin.fullName,
        role: admin.role,
        isActive: admin.isActive,
      },
      create: {
        username: admin.username,
        fullName: admin.fullName,
        passwordHash,
        role: admin.role,
        isActive: admin.isActive,
      },
    });
  }

  console.log("Seeded 2 admin accounts for production successfully.");
}

main()
  .catch((e) => {
    console.error("Seed product error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
