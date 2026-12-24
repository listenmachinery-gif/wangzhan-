import "server-only";

import { db } from "@/lib/db/client";
import { defaultNewsSettings, NEWS_SETTINGS_KEY, newsSettingsSchema } from "@/lib/news/settings";

export async function getNewsSettings() {
  const record = await db.siteSetting.findUnique({ where: { key: NEWS_SETTINGS_KEY }, select: { value: true, version: true } });
  if (!record) return { value: defaultNewsSettings, version: 0 };
  return { value: newsSettingsSchema.parse(record.value), version: record.version };
}
