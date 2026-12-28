import source from "@/data/zys-series/content.json";
import { ZYS_SLUG, zysContentSchema, type ZysModel } from "./zys-schema";
import type { PageDocument } from "@/lib/page-builder/schema";
import { productDetailPageContentSchema, type ProductDetailPageContent } from "./schema";

export const ZYS_DEFAULT = zysContentSchema.parse(source);

export function withZysContent(content: ProductDetailPageContent) {
  if (content.slug !== ZYS_SLUG || content.zys) return content;
  return { ...content, zys: ZYS_DEFAULT };
}

export function materializeZysDocument(document: PageDocument): PageDocument {
  return {
    ...document,
    nodes: document.nodes.map((node) => {
      if (node.type !== "PRODUCT_DETAIL_PAGE") return node;
      const result = productDetailPageContentSchema.safeParse(node.content);
      if (!result.success || result.data.slug !== ZYS_SLUG) return node;
      return { ...node, content: withZysContent(result.data) };
    }),
  };
}

export const zysNumber = new Intl.NumberFormat("en-US");
export const zysArea = (model: ZysModel) => `${zysNumber.format(model.length)} × ${zysNumber.format(model.width)} mm`;

export const zysSurfaceArea = ({ length, width }: ZysModel) => length * width / 1_000_000;

export function parseZysDimension(input: string) {
  const value = input.trim();
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(value)) return null;
  const number = Number(value.replaceAll(",", ""));
  return Number.isFinite(number) && number > 0 ? number : null;
}

export function findZysFits(models: ZysModel[], length: number, width: number) {
  return models.filter((model) => (
    (length <= model.length && width <= model.width) ||
    (width <= model.length && length <= model.width)
  )).sort((a, b) => zysSurfaceArea(a) - zysSurfaceArea(b));
}
