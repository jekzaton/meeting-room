export type GuideTargetRoleType = "USER" | "ADMIN";
export type GuideRoleTab = "ALL" | "USER" | "ADMIN";

export interface MeetingGuideRecord {
  id: string;
  title: string;
  description: string | null;
  targetRole: GuideTargetRoleType;
  version: string;
  pdfUrl: string;
  fileName: string | null;
  fileSize: number | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MeetingGuideFormPayload {
  title: string;
  description: string | null;
  targetRole: GuideTargetRoleType;
  version: string;
  pdfUrl: string;
  fileName: string | null;
  fileSize: number | null;
  sortOrder: number;
  isActive: boolean;
}

export function resolveGuidePdfHref(rawUrl: string): string {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/meeting-room";
  if (!rawUrl) return "";
  if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
    return rawUrl;
  }
  if (rawUrl.startsWith(basePath)) return rawUrl;
  return `${basePath}${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`;
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
