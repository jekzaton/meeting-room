import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  createPersonDbConnection,
  resyncDepartmentsFromPersonDb,
<<<<<<< HEAD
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
=======
  resyncPositionTypesFromPersonDb,
  resyncPositionsFromPersonDb,
} from "@/lib/person-db";

const VALID_RESOURCES = ["departments", "positions", "position-types"] as const;

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  const session = await auth();
  const isAdmin =
    (session?.user as { accountTable?: string })?.accountTable === "ADMIN";
  if (!isAdmin) {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 },
    );
  }

  const { resource } = await context.params;
  if (!(VALID_RESOURCES as readonly string[]).includes(resource)) {
    return NextResponse.json({ error: "Invalid resource" }, { status: 404 });
  }

  let conn;
  try {
    const body = await req.json().catch(() => ({}));
    conn = await createPersonDbConnection(body);

    const summary =
      resource === "departments"
        ? await resyncDepartmentsFromPersonDb(conn)
        : resource === "position-types"
          ? await resyncPositionTypesFromPersonDb(conn)
          : await resyncPositionsFromPersonDb(conn);

    return NextResponse.json({ success: true, summary });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "ไม่สามารถเชื่อมต่อ Server 172.16.101.34 (person_yth_db) ได้";
    return NextResponse.json({ error: message }, { status: 400 });
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
>>>>>>> d5e605f1c2bbb402e34e3d59ce04ae478eb3459d
}
