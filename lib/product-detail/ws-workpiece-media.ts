import type { PrismaClient } from "@prisma/client";
import type { PageDocument } from "@/lib/page-builder/schema";
import { productDetailPageContentSchema, type ProductDetailPageContent } from "./schema";
import copy from "./ws-copy.json";
import { resolveFolderWorkpieceLibrary } from "./qws-workpiece-media";
import { WS_SLUG } from "./ws-specs";

type Workpiece = ProductDetailPageContent["sections"]["material-versatility"]["items"][number];
type MediaDatabase = Pick<PrismaClient, "mediaAsset">;

export function resolveWsWorkpieceMedia(items: Workpiece[], database?: MediaDatabase) {
  return resolveFolderWorkpieceLibrary(items, copy.parts, database);
}

function reusePublishedImage<T extends { image: string; imageAlt: string; approvedImage?: string }>(
  draft: T,
  published: T | undefined,
) {
  if (draft.image || draft.approvedImage === "" || !published?.image || published.approvedImage === "") return draft;
  return { ...draft, image: published.image, imageAlt: draft.imageAlt || published.imageAlt };
}

export async function syncWsDraftMedia(document: PageDocument, published: PageDocument | undefined, database: MediaDatabase): Promise<PageDocument> {
  const node = document.nodes.find((entry) => entry.type === "PRODUCT_DETAIL_PAGE");
  const content = productDetailPageContentSchema.safeParse(node?.content);
  if (!node || !content.success || content.data.slug !== WS_SLUG) return document;

  const publishedContent = productDetailPageContentSchema.safeParse(
    published?.nodes.find((entry) => entry.type === "PRODUCT_DETAIL_PAGE")?.content,
  );
  const previous = publishedContent.success && publishedContent.data.productId === content.data.productId
    ? publishedContent.data.sections : undefined;
  const sections = content.data.sections;
  const parts = sections["material-versatility"];
  const applications = sections["industry-applications"];

  const workpieces = await resolveWsWorkpieceMedia(parts.items.map((item) => reusePublishedImage(item,
    previous?.["material-versatility"].items.find((entry) => entry.id === item.id || entry.material === item.material),
  )), database);

  return {
    ...document,
    nodes: document.nodes.map((entry) => entry.id === node.id ? {
      ...entry, content: {
        ...content.data, sections: {
          ...sections,
          "material-versatility": { ...parts, items: workpieces },
          "industry-applications": { ...applications, items: applications.items.map((item) => reusePublishedImage(item,
            previous?.["industry-applications"].items.find((entry) => entry.id === item.id || entry.title === item.title),
          )) },
        },
      },
    } : entry),
  };
}
