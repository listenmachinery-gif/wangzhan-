import { isHydraulicPressBrake } from "@/lib/product-detail/hydraulic-press-brake-copy";
import { pressBrakeIconFor, pressBrakeIcons } from "@/lib/product-detail/press-brake-icons";
import type { ProductDetailPageContent } from "@/lib/product-detail/schema";

const WC67K = "torsion-bar-cnc-press-brake";
const toolingId = "custom-punches-and-dies";
const toolingDescription = "Special punch profiles and die openings can be selected for deep channels, short return flanges and specified inside radii. Send your part drawing so we can check tooling clearance and compatibility with your WC67K.";
const toolingAlt = "Custom press brake punches and V-dies for the WC67K torsion bar CNC press brake";

export function preparePressBrakeIconUpdate(content: ProductDetailPageContent, wc67kToolingImage?: string): ProductDetailPageContent {
  if (!isHydraulicPressBrake(content.slug)) return content;
  const icons = pressBrakeIcons[content.slug];
  const overview = content.sections.overview;
  const advantages = content.sections["core-advantages"];
  const sections = {
    ...content.sections,
    overview: {
      ...overview,
      highlights: overview.highlights.map((item) => ({
        ...item, iconKey: item.iconKey ?? pressBrakeIconFor(icons.overview, item.label, "sliders"),
      })),
    },
    "core-advantages": {
      ...advantages,
      items: advantages.items.map((item) => ({
        ...item, iconKey: item.iconKey ?? pressBrakeIconFor(icons.advantages, item.title, "wrench"),
      })),
    },
  };

  if (content.slug === WC67K) {
    const original = sections["optional-configurations"];
    const matches = original.items.filter((item) =>
      item.id === toolingId || /^(?:(?:custom|special) punches (?:&|and) dies|custom tooling)$/i.test(item.title),
    );
    const retained = original.items.filter((item) => !matches.includes(item));
    if (matches.length > 1 || retained.length !== 5 || retained.some((item) => /TP10S/i.test(item.title))) {
      throw new Error("Review the current WC67K options before adding the tooling card.");
    }
    const [previous] = matches;
    sections["optional-configurations"] = {
      ...original,
      eyebrow: "OPTIONAL CONFIGURATIONS",
      title: "Tooling, Backgauge and Clamping Options for the WC67K",
      description: "TP10S touchscreen control comes standard on the WC67K. Choose tooling, backgauge, clamping and other upgrades to suit your parts. Availability depends on the machine configuration.",
      items: [
        ...retained,
        {
          id: previous?.id ?? toolingId,
          title: "Custom Punches & Dies",
          description: toolingDescription,
          image: previous?.image || wc67kToolingImage || "",
          imageAlt: previous?.image && previous.image !== wc67kToolingImage && previous.imageAlt ? previous.imageAlt : toolingAlt,
          compatibleModels: previous?.compatibleModels ?? [],
          availability: "optional",
        },
      ],
    };
  }

  return { ...content, sections };
}
