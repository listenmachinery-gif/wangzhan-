import type { PrismaClient } from "@prisma/client";

import { defaultMachineFinderContent, machineFinderContentSchema } from "@/lib/machine-finder/config";
import { DEFAULT_SMART_FINDER_DOCUMENT, smartFinderDocumentSchema } from "@/lib/machine-finder/smart-config";
import { db } from "@/lib/db/client";

type RepositoryOptions = { database?: PrismaClient };

export async function getPublishedMachineFinderData(options: RepositoryOptions = {}) {
  const database = options.database ?? db;
  const [settings, aliases] = await Promise.all([
    database.machineFinderSettings.findFirst({
      where: { key: "products", status: "PUBLISHED", publishedContent: { not: undefined } },
      select: { publishedContent: true },
    }),
    database.machineSearchAlias.findMany({
      where: { status: "VERIFIED" },
      select: { targetType: true, targetId: true, alias: true },
      orderBy: [{ position: "asc" }, { alias: "asc" }],
    }),
  ]);
  const parsed = machineFinderContentSchema.safeParse(settings?.publishedContent);
  return { content: parsed.success ? parsed.data : defaultMachineFinderContent, aliases };
}

export async function getPublishedSmartMachineFinderData(options: RepositoryOptions = {}) {
  const database = options.database ?? db;
  const settings = await database.machineFinderSettings.findFirst({
    where: { key: "smart-products", status: "PUBLISHED", publishedContent: { not: undefined } },
    select: { publishedContent: true },
  });
  const parsed = smartFinderDocumentSchema.safeParse(settings?.publishedContent);
  return parsed.success ? parsed.data : DEFAULT_SMART_FINDER_DOCUMENT;
}
