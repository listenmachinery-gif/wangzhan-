import { categoryComparisonContentSchema, categoryCoreComponentShowcaseContentSchema, categoryFaqContentSchema, categoryInquiryContentSchema, categoryHeroContentSchema, categoryProductSeriesContentSchema, categoryShearingSelectorContentSchema } from "@/lib/category-page/schemas";
import type { PageDocument } from "@/lib/page-builder/schema";
import { hydraulicPressBrakeCopy, isHydraulicPressBrake } from "@/lib/product-detail/hydraulic-press-brake-copy";
import { bendingEstimateNote, hydraulicPressBrakeSlugs } from "@/lib/product-detail/hydraulic-press-brake-upgrade";
import type { ProductDetailPageContent } from "@/lib/product-detail/schema";
import { productPublicPath } from "@/lib/products/public-product-url";

export const bendingSeriesSeo = {
  title: "Hydraulic Press Brakes & Sheet Metal Folding Machines | ZYRON",
  description: "Compare hydraulic press brakes and sheet metal folding machines. Review NC and CNC controls, compare working lengths and estimate air bending force.",
};
const forceLabel = "Nominal force of listed models";
const dash = "—";

function span(product: ProductDetailPageContent, column: string, unit: string) {
  const rows = product.sections["technical-specifications"].rows;
  const values = rows.map((row) => Number(row.cells[column])).filter((value) => Number.isFinite(value) && value > 0);
  const format = (value: number) => value.toLocaleString("en-US");
  return values.length ? `${format(Math.min(...values))}–${format(Math.max(...values))} ${unit}` : "See model specifications";
}

export function upgradeHydraulicPressBrakeSeries(document: PageDocument, catalogue: ReadonlyMap<string, ProductDetailPageContent>): PageDocument {
  const brakes = hydraulicPressBrakeSlugs.map((slug) => {
    const item = catalogue.get(slug);
    if (!item) throw new Error(`Missing published product documentation for ${slug}`);
    return item;
  });
  return { ...document, nodes: document.nodes.map((node) => {
    switch (node.type) {
      case "CATEGORY_HERO": {
        const original = categoryHeroContentSchema.parse(node.content);
        return { ...node, content: {
          ...original, title: "Hydraulic Press Brakes & Sheet Metal Folding Machines", highlight: "",
          description: "Compare NC, torsion bar CNC and electro-hydraulic servo press brakes by how they position the sheet and control the ram. For long, straight folds in thin panels, review the sheet metal folding machines alongside them.",
        } };
      }
      case "CATEGORY_PRODUCT_SERIES": {
        const original = categoryProductSeriesContentSchema.parse(node.content);
        return { ...node, content: { ...original, manualItems: original.manualItems.map((item) => {
          const slug = item.href.split("/").at(-1) ?? "";
          const product = catalogue.get(slug);
          if (!product || !isHydraulicPressBrake(slug)) return item;
          const copy = hydraulicPressBrakeCopy[slug];
          return { ...item, productId: product.productId, model: copy.model, description: copy.rangeCopy,
            image: product.hero.image, imageAlt: product.hero.imageAlt, href: productPublicPath(slug) };
        }) } };
      }
      case "CATEGORY_COMPARISON": {
        const original = categoryComparisonContentSchema.parse(node.content);
        const [servo, torsion, nc] = brakes;
        const comparison = {
          headers: ["Selection criterion", ...hydraulicPressBrakeSlugs.map((slug) => hydraulicPressBrakeCopy[slug].name)],
          rows: [
            ["Ram synchronization", "Independent Y1/Y2 with linear scale feedback", "Mechanical torsion bar", "Mechanical synchronization with Y-axis depth stop"],
            ["Backgauge positioning", "Programmable X; additional axes are configuration dependent", "Programmed X; optional R axis", "Motorized X-axis positioning"],
            ["Control", "Electro-hydraulic servo CNC; confirm controller by configuration", "Standard TP10S touchscreen angle programming", "E21 NC for backgauge position and bend depth"],
            ["Typical workpieces", "Long panels and complex multi-bend parts", "Repeat panels and channels with several bends", "Brackets, channels and covers in short production runs"],
            [forceLabel, span(servo, "nominal_pressure", "kN"), span(torsion, "nominal_force", "kN"), span(nc, "nominal_force", "kN")],
            ["Maximum bending width of listed models", span(servo, "max_bending_width", "mm"), dash, dash],
            ["Worktable length of listed models", dash, span(torsion, "worktable_length", "mm"), span(nc, "worktable_length", "mm")],
          ],
        };
        const entry = { id: "hydraulic-press-brakes", title: "Hydraulic Press Brakes · Ram Control, Positioning and Capacity", comparison };
        const products = original.products.map((item) => {
          const product = brakes.find((record) => productPublicPath(record.slug) === item.href);
          return product ? { ...item, name: product.hero.title, image: product.hero.image, imageAlt: product.hero.imageAlt } : item;
        });
        return { ...node, content: {
          ...original, title: "Compare Press Brakes and Sheet Metal Folding Machines",
          description: "Compare ram synchronization, positioning, controls and listed model sizes. The separate folding-machine table covers long, straight folds.",
          products, comparison, comparisonTables: original.comparisonTables.some((item) => item.id === entry.id)
            ? original.comparisonTables.map((item) => item.id === entry.id ? entry : item) : [entry, ...original.comparisonTables],
          ctaLabel: original.ctaHref === "#machine-selector" ? "Estimate Bending Force" : original.ctaLabel,
        } };
      }
      case "CATEGORY_SHEARING_SELECTOR": {
        const original = categoryShearingSelectorContentSchema.parse(node.content);
        if (original.layout !== "PRESS_BRAKE_TONNAGE_CALCULATOR" || original.description.includes(bendingEstimateNote)) return node;
        return { ...node, content: { ...original, description: `${original.description} ${bendingEstimateNote}` } };
      }
      case "CATEGORY_CORE_COMPONENT_SHOWCASE": {
        const original = categoryCoreComponentShowcaseContentSchema.parse(node.content);
        return { ...node, content: { ...original,
          subtitle: "Select the punch profile and die opening for the part.",
          description: "Match the punch, die opening and bending method to the sheet thickness, inside radius and required flange length. Confirm tool ratings and part clearance against the drawing.",
          points: [
            { id: "profile", title: "Punch profile", description: "Check part clearance" },
            { id: "die", title: "Die opening", description: "Match thickness and radius" },
            { id: "load", title: "Tool load", description: "Confirm rated capacity" },
            { id: "alignment", title: "Setup", description: "Verify the first part" },
          ],
        } };
      }
      case "CATEGORY_INQUIRY": {
        const original = categoryInquiryContentSchema.parse(node.content);
        const images: Record<string, { image: string; imageAlt: string }> = {
          "service-selection": { image: brakes[0].hero.image, imageAlt: "WE67K electro-hydraulic servo CNC press brake" },
          "service-consultation": { image: "/products/bending/engineering/v-opening.svg", imageAlt: "Sheet thickness and die opening diagram" },
          "service-configuration": { image: "/products/bending/engineering/channel-sequence.svg", imageAlt: "Two bends forming an unequal-flange channel" },
          "service-quotation": { image: "/products/bending/engineering/quote-scope.svg", imageAlt: "Machine and tooling scope checklist" },
        };
        return { ...node, content: { ...original, services: original.services.map((item) => ({ ...item, ...images[item.id] })) } };
      }
      case "CATEGORY_FAQ": {
        const original = categoryFaqContentSchema.parse(node.content);
        return { ...node, content: { ...original, categories: original.categories.map((category) => ({
          ...category, items: category.items.map((item) => item.id === "bq07"
            ? { ...item, relatedHref: productPublicPath(hydraulicPressBrakeSlugs[0]), relatedLabel: "Compare WE67K electro-hydraulic servo CNC control" }
            : item.id === "bq08" && !item.relatedHref
              ? { ...item, relatedHref: productPublicPath(hydraulicPressBrakeSlugs[1]), relatedLabel: "Explore WC67K torsion bar CNC control" }
              : item),
        })) } };
      }
      default: return node;
    }
  }) };
}
