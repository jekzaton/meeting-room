// ============================================================================
// ข้อมูลลิขสิทธิ์และเครดิตผู้พัฒนาระบบ (ห้ามแก้ไขหรือดัดแปลงโดยไม่ได้รับอนุญาต)
// ============================================================================

export const APP_CREDIT = Object.freeze({
  TEXT: "@2026 By Ton Thanatnin version 1.0 โรงพยาบาลยางตลาด",
  YEAR: "2026",
  AUTHOR: "Ton Thanatnin",
  VERSION: "version 1.0",
  ORGANIZATION: "โรงพยาบาลยางตลาด",
  // รหัสตรวจสอบความถูกต้องของข้อความเครดิต (ห้ามแก้ไข)
  SIGNATURE: "3a9f7c2e",
} as const);

/**
 * ฟังก์ชันคำนวณ Checksum จากข้อความเครดิตเพื่อตรวจสอบการดัดแปลง
 */
export function computeCreditSignature(value: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

// ค่า Signature ที่ถูกต้องของ '@2026 By Ton Thanatnin version 1.0 โรงพยาบาลยางตลาด'
export const EXPECTED_CREDIT_SIGNATURE = computeCreditSignature(
  "@2026 By Ton Thanatnin version 1.0 โรงพยาบาลยางตลาด",
);

/**
 * ตรวจสอบว่าค่าคงที่ APP_CREDIT ยังคงสมบูรณ์และไม่ถูกแก้ไขดัดแปลง
 */
export function verifyCreditIntegrity(): boolean {
  if (!APP_CREDIT || typeof APP_CREDIT.TEXT !== "string") return false;
  const currentSig = computeCreditSignature(APP_CREDIT.TEXT.trim());
  return (
    APP_CREDIT.TEXT === "@2026 By Ton Thanatnin version 1.0 โรงพยาบาลยางตลาด" &&
    currentSig === EXPECTED_CREDIT_SIGNATURE
  );
}
