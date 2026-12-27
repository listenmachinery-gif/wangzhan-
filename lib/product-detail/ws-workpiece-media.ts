import type { PrismaClient } from "@prisma/client";
import { pageDocumentSchema, type PageDocument } from "@/lib/page-builder/schema";
import { productDetailPageContentSchema, type ProductDetailPageContent } from "./schema";
import copy from "./ws-copy.json";
import { resolveFolderWorkpieceLibrary } from "./qws-workpiece-media";
import { materializeWs } from "./ws-content";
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

function readWsDocument(raw: unknown) {
  const parsed = pageDocumentSchema.safeParse(raw);
  if (!parsed.success) return;
  const node = parsed.data.nodes.find((entry) => entry.type === "PRODUCT_DETAIL_PAGE");
  const content = productDetailPageContentSchema.safeParse(node?.content);
  if (!node || !content.success || content.data.slug !== WS_SLUG) return;
  return { document: parsed.data, node, content: content.data };
}

function usesLegacyWsSections(content: ProductDetailPageContent) {
  const sections = content.sections;
  const legacyMaterials = new Set(["mild steel sheet", "galvanized steel sheet", "stainless steel sheet", "aluminum sheet", "copper sheet", "prepainted steel sheet"]);
  const legacyApplications = new Set(["steel processing & fabrication", "structural steel & construction", "heavy machinery manufacturing", "shipbuilding & marine engineering", "pressure vessels & tank manufacturing", "transportation equipment manufacturing"]);
  const oldParts = sections["material-versatility"].items.filter(({ material }) => legacyMaterials.has(material.toLowerCase())).length;
  const oldIndustries = sections["industry-applications"].items.filter(({ title }) => legacyApplications.has(title.toLowerCase())).length;
  if (oldParts >= 2 || oldIndustries >= 2) return true;
  if (content.premiumShear) return false;
  const currentParts = sections["material-versatility"].items.some(({ material }) => copy.parts.some(({ title }) => title === material));
  const currentApplications = sections["industry-applications"].items.some((item) => copy.applications.some(({ title }) => title === item.title));
  return !currentParts && !currentApplications;
}

export async function prepareWsEditorDocument(draft: unknown, published: unknown, database: MediaDatabase): Promise<PageDocument | undefined> {
  const editable = readWsDocument(draft);
  const live = readWsDocument(published);
  const matchingLive = live && (!editable || live.content.productId === editable.content.productId) ? live : undefined;
  const useLive = matchingLive && (!editable || usesLegacyWsSections(editable.content) && !usesLegacyWsSections(matchingLive.content));
  const source = useLive ? matchingLive : editable;
  if (!source) return;

  const content = materializeWs(source.content);
  const sections = content.sections;
  const previous = matchingLive?.content.sections;
  const parts = sections["material-versatility"];
  const applications = sections["industry-applications"];
  const workpieces = await resolveWsWorkpieceMedia(parts.items.map((item) => reusePublishedImage(item,
    previous?.["material-versatility"].items.find((entry) => entry.material === item.material),
  )), database);

  return {
    ...source.document,
    nodes: source.document.nodes.map((entry) => entry.id === source.node.id ? {
      ...entry, content: {
        ...content, sections: {
          ...sections,
          "material-versatility": { ...parts, items: workpieces },
          "industry-applications": { ...applications, items: applications.items.map((item) => reusePublishedImage(item,
            previous?.["industry-applications"].items.find((entry) => entry.title === item.title),
          )) },
        },
      },
    } : entry),
  };
}
