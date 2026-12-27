import { db } from "@/lib/db/client";
import copy from "./ws-copy.json";
import type { ProductDetailPageContent } from "./schema";

type Details = ProductDetailPageContent["sections"]["product-details"];

export async function resolveWsEngineeringMedia(section: Details): Promise<Details> {
  const folder = "/products/ws-components/";
  const defaults = copy.engineering.filter(({ file }) => section.items.some(({ image }) => image === folder + file));
  if (!defaults.length) return section;

  const assets = await db.mediaAsset.findMany({
    where: {
      lifecycleStatus: "ACTIVE",
      mimeType: { in: ["image/webp", "image/png", "image/jpeg"] },
      OR: [
        { checksum: { in: defaults.map(({ checksum }) => checksum) } },
        { originalName: { in: defaults.flatMap(({file, prototypeFile}) => [file, prototypeFile]), mode: "insensitive" } },
      ],
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, originalName: true, checksum: true, altText: true },
  });

  return {
    ...section,
    items: section.items.map((item) => {
      const source = defaults.find(({ file }) => item.image === folder + file);
      if (!source) return item;
      const media = assets.find(({ checksum }) => checksum === source.checksum)
        ?? assets.find(({ originalName }) => [source.file, source.prototypeFile].some((name) => name.toLowerCase() === originalName.toLowerCase()));
      return media ? { ...item, image: `/api/media/${media.id}`, alt: media.altText || item.alt } : item;
    }),
  };
}
