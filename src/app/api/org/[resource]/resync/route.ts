import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  createPersonDbConnection,
  resyncDepartmentsFromPersonDb,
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
}
