import zystSource from "@/data/zyst-series/content.json";
import zytSource from "@/data/zyt-v2/content.json";
import { ZYT_SLUG, zytContentSchema, type ZytContent, type ZytModel } from "./zyt-schema";
import { ZYST_SLUG, zystContentSchema, type ZystContent, type ZystModel, type TubeValues } from "./zyst-schema";
import source from "@/data/zys-series/content.json";
import { ZYS_SLUG, zysContentSchema, type ZysModel, type ZysContent } from "./zys-schema";
import type { PageDocument } from "@/lib/page-builder/schema";
import { productDetailPageContentSchema, type ProductDetailPageContent } from "./schema";

export const ZYS_DEFAULT = zysContentSchema.parse(source);
export const ZYST_DEFAULT = zystContentSchema.parse(zystSource);
export const ZYT_DEFAULT = zytContentSchema.parse(zytSource);
export type SheetLaserContent = ZysContent | ZystContent;
export type LaserContent = SheetLaserContent | ZytContent;
export type SheetLaserModel = ZysModel | ZystModel;
export type LaserModel = SheetLaserModel | ZytModel;
export const isZyst = (content: LaserContent): content is ZystContent => "limits" in content;
export const isZyt = (content: LaserContent): content is ZytContent => "architecture" in content;

export function withZysContent(content: ProductDetailPageContent) {
  if (content.slug === ZYT_SLUG) {
    const zyt = content.zyt ?? ZYT_DEFAULT;
    return { ...content, zyt: { ...zyt, seo: { ...zyt.seo, robotsIndex: content.seo.robotsIndex } } };
  }
  if (content.slug === ZYST_SLUG) {
    const zyst = content.zyst ?? ZYST_DEFAULT;
    return { ...content, zyst: { ...zyst, seo: { ...zyst.seo, robotsIndex: content.seo.robotsIndex } } };
  }
  if (content.slug !== ZYS_SLUG || content.zys) return content;
  return { ...content, zys: ZYS_DEFAULT };
}

export function materializeLaserDocument(document: PageDocument): PageDocument {
  return {
    ...document,
    nodes: document.nodes.map((node) => {
      if (node.type !== "PRODUCT_DETAIL_PAGE") return node;
      const result = productDetailPageContentSchema.safeParse(node.content);
      if (!result.success || !([ZYS_SLUG, ZYST_SLUG, ZYT_SLUG] as string[]).includes(result.data.slug)) return node;
      return { ...node, content: withZysContent(result.data) };
    }),
  };
}

export const zysNumber = new Intl.NumberFormat("en-US");
export const zysArea = (model: Pick<SheetLaserModel, "length" | "width">) => `${zysNumber.format(model.length)} × ${zysNumber.format(model.width)} mm`;

export const zysSurfaceArea = ({ length, width }: Pick<SheetLaserModel, "length" | "width">) => length * width / 1_000_000;

export function parseZysDimension(input: string) {
  const value = input.trim();
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(value)) return null;
  const number = Number(value.replaceAll(",", ""));
  return Number.isFinite(number) && number > 0 ? number : null;
}

export function findZysFits<T extends Pick<SheetLaserModel, "length" | "width">>(models: readonly T[], length: number, width: number) {
  return models.filter((model) => (
    (length <= model.length && width <= model.width) ||
    (width <= model.length && length <= model.width)
  )).sort((a, b) => zysSurfaceArea(a) - zysSurfaceArea(b));
}

export function zystSharedSpecs(limits: ZystContent["limits"]) {
  const n = zysNumber.format;
  return [
    { label: "Round tube outside diameter", value: `Ø${n(limits.round_tube_od_min_mm)}–${n(limits.round_tube_od_max_mm)} mm` },
    { label: "Square tube side length", value: `${n(limits.square_tube_side_min_mm)}–${n(limits.square_tube_side_max_mm)} mm` },
    { label: "Laser power", value: `${n(limits.laser_power_min_w)}–${n(limits.laser_power_max_w)} W` },
    { label: "Z-axis travel", value: `${n(limits.z_travel_mm)} mm` },
    { label: "Max. travel speed", value: `${n(limits.max_travel_m_min)} m/min` },
    { label: "Positioning accuracy", value: `±${n(limits.positioning_accuracy_plus_minus_mm)} mm` },
    { label: "Repeat positioning accuracy", value: `±${n(limits.repeat_positioning_accuracy_plus_minus_mm)} mm` },
  ];
}

export function zystTubeCheck(tube: TubeValues, limits: ZystContent["limits"]) {
  if (!tube.profile && !tube.size.trim()) return { message: "", outside: false };
  const size = parseZysDimension(tube.size);
  if (tube.size.trim() && size === null) return { message: "Enter a positive dimension in mm.", outside: true };
  if (!tube.profile) return { message: "Select round or square to check the size.", outside: false };
  const round = tube.profile === "Round";
  if (size === null) return { message: round ? "Enter the outside diameter in mm." : "Enter the outer side length in mm.", outside: false };
  const min = round ? limits.round_tube_od_min_mm : limits.square_tube_side_min_mm;
  const max = round ? limits.round_tube_od_max_mm : limits.square_tube_side_max_mm;
  const outside = size < min || size > max;
  return {
    outside,
    message: outside
      ? `Outside the listed ${min}–${max} mm range. Ask for an application review.`
      : `Within the listed ${min}–${max} mm range. Confirm stock length, wall thickness, material and clamping separately.`,
  };
}
