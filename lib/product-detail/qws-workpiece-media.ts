import type { PrismaClient } from "@prisma/client";
import { db } from "@/lib/db/client";
import copy from "./qws-copy.json";
import type { ProductDetailPageContent } from "./schema";

type Workpiece = ProductDetailPageContent["sections"]["material-versatility"]["items"][number];

function fileStem(filename: string) {
  return filename.toLowerCase().replace(/\.[^.]+$/, "").replace(/\s*\(\d+\)$/, "").trim();
}

export function resolveQwsWorkpieceMedia(items: Workpiece[]) {
  return resolveFolderWorkpieceLibrary(items, copy.parts);
}

export async function resolveFolderWorkpieceLibrary(
  items: Workpiece[],
  configuredSources: { title: string; file: string; prototypeFile: string; checksum: string; alt: string }[],
  database: Pick<PrismaClient, "mediaAsset"> = db,
): Promise<Workpiece[]> {
  const unbound = items.filter((item) => !item.image && item.approvedImage !== "");
  const sources = configuredSources.filter(({ title }) =>
    unbound.some(({ material }) => material.trim().toLowerCase() === title.toLowerCase()));
  if (!sources.length) return items;

  const stems = sources.flatMap(({ file, prototypeFile }) => [fileStem(file), fileStem(prototypeFile)]);
  const media = await database.mediaAsset.findMany({
    where: {
      lifecycleStatus: "ACTIVE",
      mimeType: { in: ["image/webp", "image/png", "image/jpeg", "image/avif"] },
      OR: [
        { checksum: { in: sources.map(({ checksum }) => checksum) } },
        ...stems.map((stem) => ({ originalName: { startsWith: stem, mode: "insensitive" as const } })),
      ],
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, originalName: true, checksum: true, altText: true },
  });

  return items.map((item) => {
    if (item.image || item.approvedImage === "") return item;
    const source = sources.find(({ title }) => title.toLowerCase() === item.material.trim().toLowerCase());
    if (!source) return item;
    const names = [fileStem(source.file), fileStem(source.prototypeFile)];
    const asset = media.find(({ checksum }) => checksum === source.checksum)
      ?? media.find(({ originalName }) => names.includes(fileStem(originalName)));
    return asset ? { ...item, image: `/api/media/${asset.id}`, imageAlt: item.imageAlt || asset.altText || source.alt } : item;
  });
}
