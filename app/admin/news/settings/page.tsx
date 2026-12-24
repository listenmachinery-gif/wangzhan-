import { NewsSettingsEditor } from "@/components/admin/news/NewsSettingsEditor";
import { requirePermission } from "@/lib/auth/guards";
import { getNewsSettings } from "@/lib/news/settings-repository";

export const dynamic = "force-dynamic";

export default async function AdminNewsSettingsPage() {
  await requirePermission("page.publish");
  const settings = await getNewsSettings();
  return <NewsSettingsEditor initial={settings.value} version={settings.version} />;
}
