import { notFound } from "next/navigation";

import { ApplicationContentEditor } from "@/components/admin/applications/ApplicationContentEditor";
import { requirePermission } from "@/lib/auth/guards";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db/client";
import { ApplicationsContentService, ApplicationsNotFoundError } from "@/lib/services/applications-content-service";

export const dynamic = "force-dynamic";

export default async function EditApplicationContentPage({ params }: { params: Promise<{ id: string }> }) {
  const principal = await requirePermission("page.read");
  const { id } = await params;
  try {
    const [record, media] = await Promise.all([
      new ApplicationsContentService().get(principal, id),
      db.mediaAsset.findMany({ where: { lifecycleStatus: "ACTIVE", mimeType: { startsWith: "image/" } }, select: { id: true, originalName: true, mimeType: true, altText: true }, orderBy: { createdAt: "desc" }, take: 500 }),
    ]);
    const serialized = JSON.parse(JSON.stringify(record));
    const title = typeof serialized.draftContent?.title === "string" ? serialized.draftContent.title : serialized.key;
    return <div className="space-y-6"><header><p className="text-sm font-semibold text-[#5F9500]">Applications 页面编辑</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">编辑：{title}</h1><p className="mt-2 text-sm text-neutral-600">草稿、线上内容和历史版本相互独立；回滚只生成新草稿。</p></header><ApplicationContentEditor initialRecord={serialized} media={media} canWrite={can(principal, "page.write")} canPublish={can(principal, "page.publish")} /></div>;
  } catch (error) { if (error instanceof ApplicationsNotFoundError) notFound(); throw error; }
}
