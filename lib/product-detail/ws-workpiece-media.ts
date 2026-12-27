import { db } from "@/lib/db/client";
import copy from "./ws-copy.json";
import { resolveFolderWorkpieceLibrary } from "./qws-workpiece-media";
import type { ProductDetailPageContent } from "./schema";

type Workpiece = ProductDetailPageContent["sections"]["material-versatility"]["items"][number];

export async function resolveWsWorkpieceMedia(items: Workpiece[]) {
  const ids = items.flatMap(({ image, approvedImage }) => {
    const id = /^\/api\/media\/([a-z0-9]+)$/i.exec(image)?.[1];
    return id && approvedImage !== "" ? [id] : [];
  });
  const [libraryItems, boundAssets] = await Promise.all([
    resolveFolderWorkpieceLibrary(items, copy.parts),
    ids.length ? db.mediaAsset.findMany({
      where: { id: { in: ids }, lifecycleStatus: "ACTIVE" },
      select: { id: true, checksum: true, originalName: true },
    }) : [],
  ]);
  return libraryItems.map((item, index) => {
    if (item.approvedImage === "") return { ...item, image: "" };
    const source = copy.parts.find(({ title }) => title.toLowerCase() === item.material.trim().toLowerCase());
    if (!source) return item;
    if (items[index].image) {
      const boundAsset = boundAssets.find(({ id }) => item.image === `/api/media/${id}`);
      const matchesSource = item.image === `/products/ws-formed-parts/${source.file}`
        || boundAsset?.checksum === source.checksum
        || [source.file, source.prototypeFile].some((name) => name.toLowerCase() === boundAsset?.originalName.toLowerCase());
      return matchesSource ? { ...item, photoCredit: source.photoCredit } : item;
    }

    return {
      ...item,
      image: item.image || `/products/ws-formed-parts/${source.file}`,
      imageAlt: item.imageAlt || source.alt,
      photoCredit: source.photoCredit,
    };
  });
}
