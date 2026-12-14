import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const UPLOAD_SUBDIR = "uploads/guides";
const PUBLIC_DIR = path.join(process.cwd(), "public");
const GUIDES_UPLOAD_DIR = path.join(PUBLIC_DIR, UPLOAD_SUBDIR);

const MAX_PDF_SIZE_BYTES = 25 * 1024 * 1024; // รองรับ PDF สูงสุด 25MB

export async function saveGuidePdfFile(file: File): Promise<{
  pdfUrl: string;
  fileName: string;
  fileSize: number;
}> {
  const isPdfMime = file.type === "application/pdf";
  const isPdfExt = file.name.toLowerCase().endsWith(".pdf");

  if (!isPdfMime && !isPdfExt) {
    throw new Error("รองรับเฉพาะไฟล์เอกสารนามสกุล .pdf เท่านั้น");
  }

  if (file.size <= 0) {
    throw new Error("ไฟล์เอกสารว่างเปล่า กรุณาเลือกไฟล์ใหม่");
  }

  if (file.size > MAX_PDF_SIZE_BYTES) {
    throw new Error(`ไฟล์ "${file.name}" มีขนาดเกิน 25MB`);
  }

  await fs.mkdir(GUIDES_UPLOAD_DIR, { recursive: true });

  const storedName = `guide-${Date.now()}-${crypto.randomBytes(6).toString("hex")}.pdf`;
  const fullPath = path.join(GUIDES_UPLOAD_DIR, storedName);

  const arrayBuffer = await file.arrayBuffer();
  await fs.writeFile(fullPath, Buffer.from(arrayBuffer));

  return {
    pdfUrl: `/${UPLOAD_SUBDIR}/${storedName}`,
    fileName: file.name,
    fileSize: file.size,
  };
}

export async function deleteGuidePdfFile(
  pdfUrl: string | null | undefined,
): Promise<void> {
  if (!pdfUrl || !pdfUrl.startsWith(`/${UPLOAD_SUBDIR}/`)) return;

  const cleanRelative = pdfUrl.replace(/^\/+/, "");
  const resolvedPath = path.resolve(PUBLIC_DIR, cleanRelative);

  // ป้องกันการลบไฟล์นอกโฟลเดอร์ public/uploads/guides
  if (!resolvedPath.startsWith(GUIDES_UPLOAD_DIR + path.sep)) {
    return;
  }

  try {
    await fs.unlink(resolvedPath);
  } catch {
    // ข้ามหากไฟล์ถูกลบไปแล้ว
  }
}
