import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  saveRoomImageFile,
  deleteRoomImageFiles,
  normalizeRoomImages,
} from "@/lib/room-storage";

function isAdminSession(session: unknown): boolean {
  const s = session as { user?: { accountTable?: string } } | null;
  return s?.user?.accountTable === "ADMIN";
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
    const formData = await req.formData();
    const files = formData
      .getAll("files")
      .filter((item): item is File => item instanceof File && item.size > 0);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "กรุณาเลือกไฟล์รูปภาพอย่างน้อย 1 รูป" },
        { status: 400 },
      );
    }

    if (files.length > 10) {
      return NextResponse.json(
        { error: "อัปโหลดได้สูงสุดครั้งละ 10 รูป" },
        { status: 400 },
      );
    }

    const uploadedUrls: string[] = [];
    for (const file of files) {
      const savedUrl = await saveRoomImageFile(file);
      uploadedUrls.push(savedUrl);
    }

    return NextResponse.json({ urls: uploadedUrls }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "ไม่สามารถอัปโหลดรูปภาพได้";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!isAdminSession(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const urls = normalizeRoomImages(body?.urls);
    if (urls.length > 0) {
      await deleteRoomImageFiles(urls);
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}
