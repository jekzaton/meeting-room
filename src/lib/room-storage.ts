import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const UPLOAD_SUBDIR = "uploads/rooms";
const PUBLIC_DIR = path.join(process.cwd(), "public");
const ROOMS_UPLOAD_DIR = path.join(PUBLIC_DIR, UPLOAD_SUBDIR);

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB ต่อรูป

export function normalizeRoomImages(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is string =>
      typeof item === "string" && item.trim().length > 0,
  );
}

export async function saveRoomImageFile(file: File): Promise<string> {
  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    throw new Error(
      `ไม่รองรับไฟล์ประเภท ${file.type} (รองรับเฉพาะ JPG, PNG, WEBP, GIF)`,
    );
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(`ไฟล์ "${file.name}" มีขนาดเกิน 5MB`);
  }

  await fs.mkdir(ROOMS_UPLOAD_DIR, { recursive: true });

  const fileName = `room-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const fullPath = path.join(ROOMS_UPLOAD_DIR, fileName);

  const arrayBuffer = await file.arrayBuffer();
  await fs.writeFile(fullPath, Buffer.from(arrayBuffer));

  return `/${UPLOAD_SUBDIR}/${fileName}`;
}

export async function deleteRoomImageFiles(urls: string[]): Promise<void> {
  for (const url of urls) {
    if (!url.startsWith(`/${UPLOAD_SUBDIR}/`)) continue;

    const cleanRelative = url.replace(/^\/+/, "");
    const resolvedPath = path.resolve(PUBLIC_DIR, cleanRelative);

    // ป้องกันการลบไฟล์นอกโฟลเดอร์ public/uploads/rooms
    if (!resolvedPath.startsWith(ROOMS_UPLOAD_DIR + path.sep)) {
      continue;
    }

    try {
      await fs.unlink(resolvedPath);
    } catch {
      // ข้ามหากไฟล์ถูกลบไปแล้ว
    }
  }
}
