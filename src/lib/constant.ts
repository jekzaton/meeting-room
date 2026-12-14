// ============================================================================
// ข้อมูลลิขสิทธิ์และเครดิตผู้พัฒนาระบบ
// ============================================================================

const CREDIT_YEAR = "2026";
const CREDIT_AUTHOR = "Ton Thanatnin";
const CREDIT_VERSION = "version 1.0";
const CREDIT_ORGANIZATION = "โรงพยาบาลยางตลาด";
const CREDIT_TEXT = `@${CREDIT_YEAR} By ${CREDIT_AUTHOR} ${CREDIT_VERSION} ${CREDIT_ORGANIZATION}`;

/**
 * ฟังก์ชันคำนวณ Checksum จากข้อความเครดิตเพื่อตรวจสอบการดัดแปลงบนหน้าเว็บ
 */
export function computeCreditSignature(value: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export const EXPECTED_CREDIT_SIGNATURE = computeCreditSignature(
  CREDIT_TEXT.trim(),
);

export const APP_CREDIT = Object.freeze({
  TEXT: CREDIT_TEXT,
  YEAR: CREDIT_YEAR,
  AUTHOR: CREDIT_AUTHOR,
  VERSION: CREDIT_VERSION,
  ORGANIZATION: CREDIT_ORGANIZATION,
  SIGNATURE: EXPECTED_CREDIT_SIGNATURE,
} as const);

/**
 * ตรวจสอบว่าค่าคงที่ APP_CREDIT ยังคงสมบูรณ์และตรงกับ Signature ปัจจุบัน
 */
export function verifyCreditIntegrity(): boolean {
  if (!APP_CREDIT || typeof APP_CREDIT.TEXT !== "string") return false;
  const trimmed = APP_CREDIT.TEXT.trim();
  if (!trimmed) return false;
  return computeCreditSignature(trimmed) === EXPECTED_CREDIT_SIGNATURE;
}
