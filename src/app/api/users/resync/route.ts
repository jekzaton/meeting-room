import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  createPersonDbConnection,
  resyncAccountsFromPersonDb,
} from "@/lib/person-db";

export async function POST(req: NextRequest) {
  const session = await auth();
  const isAdmin =
    (session?.user as { accountTable?: string })?.accountTable === "ADMIN";
  if (!isAdmin) {
    return NextResponse.json(
      { error: "สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น" },
      { status: 403 },
    );
  }

  let conn;
  try {
    const body = await req.json().catch(() => ({}));
    conn = await createPersonDbConnection(body);

    const summary = await resyncAccountsFromPersonDb(
      conn,
      body?.defaultPassword || "user1234",
    );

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
