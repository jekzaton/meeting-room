import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateAndSeedDefaultGuides } from "@/lib/default-guides-pdf";
import MeetingGuideWorkspace from "@/components/admin/meeting-guide/MeetingGuideWorkspace";
import type { MeetingGuideRecord } from "@/components/admin/meeting-guide/types";

export const dynamic = "force-dynamic";

export default async function AdminMeetingGuidePage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/admin/meeting-guide");
  }

  const isAdmin =
    (session.user as { accountTable?: string }).accountTable === "ADMIN";

  // หากยังไม่มีคู่มือในระบบเลย ให้สร้างคู่มือ User & Admin PDF อัตโนมัติทันที
  const totalCount = await prisma.meetingGuide.count();
  if (totalCount === 0) {
    await generateAndSeedDefaultGuides(false).catch((err) => {
      console.error("[AUTO_SEED_MEETING_GUIDES_ERROR]", err);
    });
  }

  const guides = await prisma.meetingGuide.findMany({
    where: isAdmin ? {} : { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  const serializedGuides: MeetingGuideRecord[] = guides.map((g) => ({
    id: g.id,
    title: g.title,
    description: g.description ?? null,
    targetRole: g.targetRole,
    version: g.version,
    pdfUrl: g.pdfUrl,
    fileName: g.fileName ?? null,
    fileSize: g.fileSize ?? null,
    sortOrder: g.sortOrder,
    isActive: g.isActive,
    createdAt: g.createdAt.toISOString(),
    updatedAt: g.updatedAt.toISOString(),
  }));

  return (
    <MeetingGuideWorkspace initialGuides={serializedGuides} isAdmin={isAdmin} />
  );
}
