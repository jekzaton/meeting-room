import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generateAndSeedDefaultGuides } from "@/lib/default-guides-pdf";

export async function POST() {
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
    const guides = await generateAndSeedDefaultGuides(true);
    return NextResponse.json(guides, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "ไม่สามารถสร้างคู่มือ PDF เริ่มต้นได้",
      },
      { status: 500 },
    );
  }
}
