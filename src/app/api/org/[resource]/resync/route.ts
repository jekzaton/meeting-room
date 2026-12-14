import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  createPersonDbConnection,
  resyncDepartmentsFromPersonDb,
  resyncPositionsFromPersonDb,
} from "@/lib/person-db";

const VALID_RESOURCES = ["departments", "positions"] as const;
type ValidResource = (typeof VALID_RESOURCES)[number];

function isValidResource(value: string): value is ValidResource {
  return (VALID_RESOURCES as readonly string[]).includes(value);
}

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string } | undefined)?.role;

    if (!session?.user || role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "ไม่มีสิทธิ์เข้าถึงส่วนนี้" },
        { status: 401 },
      );
    }

    const { resource } = await context.params;
    if (!isValidResource(resource)) {
      return NextResponse.json(
        { success: false, message: `ไม่รองรับทรัพยากร: ${resource}` },
        { status: 400 },
      );
    }

    const conn = await createPersonDbConnection();
    try {
      const result =
        resource === "departments"
          ? await resyncDepartmentsFromPersonDb(conn)
          : await resyncPositionsFromPersonDb(conn);

      return NextResponse.json({
        success: true,
        ...result,
        resource,
      });
    } finally {
      await conn.end();
    }
  } catch (error) {
    console.error("POST /api/org/[resource]/resync error:", error);
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "เกิดข้อผิดพลาดในการซิงค์ข้อมูลจากฐานข้อมูลบุคลากร",
      },
      { status: 500 },
    );
  }
}
