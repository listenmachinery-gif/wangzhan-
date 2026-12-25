import type { FoldingIcon } from "@/lib/product-detail/folding";
import {
  AlignVerticalJustifyCenter, BadgeCheck, DraftingCompass, Gauge, History, Layers,
  Link, Link2, ListOrdered, MonitorCog, Move, MoveHorizontal, MoveVertical,
  PanelsTopLeft, RefreshCw, Ruler, Save, Settings, SlidersHorizontal, Workflow, Wrench,
  type LucideIcon,
} from "lucide-react";

import { pressBrakeIconLabels, type PressBrakeIconKey } from "@/lib/product-detail/press-brake-icons";

const brakeGlyphs: Record<PressBrakeIconKey, LucideIcon> = {
  sliders: SlidersHorizontal, ruler: Ruler, "move-horizontal": MoveHorizontal,
  "align-vertical": AlignVerticalJustifyCenter, compass: DraftingCompass, move: Move,
  "list-ordered": ListOrdered, "move-vertical": MoveVertical, refresh: RefreshCw,
  link: Link, "link-2": Link2, monitor: MonitorCog, workflow: Workflow,
  history: History, panels: PanelsTopLeft, save: Save, wrench: Wrench,
};

const variants = {
  hero: { className: "size-8 shrink-0 text-[#70B500]", strokeWidth: 1.8 },
  overview: { className: "size-8 shrink-0 text-[#70B500]", strokeWidth: 2 },
  advantage: { className: "ml-auto size-16 text-[#70B500]", strokeWidth: 1.6 },
  quote: { className: "mx-auto size-7 text-[#4A525A]", strokeWidth: 2 },
} as const;

const quoteIcons = {
  "machine-selection": [Gauge, "Gauge"],
  "capacity-review": [Layers, "Layers"],
  "configuration-support": [Settings, "Settings"],
  "detailed-quotation": [BadgeCheck, "BadgeCheck"],
  "service-selection": [Gauge, "Gauge"],
  "service-consultation": [Layers, "Layers"],
  "service-configuration": [Settings, "Settings"],
  "service-quotation": [BadgeCheck, "BadgeCheck"],
} satisfies Record<string, [LucideIcon, string]>;

export function ProductFeatureIcon({ glyph: Icon, slot, name }: {
  glyph: LucideIcon;
  slot: keyof typeof variants;
  name?: string;
}) {
  return <Icon {...variants[slot]} data-feature-slot={slot} data-feature-icon={name} aria-hidden="true" focusable="false" />;
}

export function PressBrakeFeatureIcon({ iconKey, slot }: {
  iconKey: PressBrakeIconKey;
  slot: "hero" | "overview" | "advantage";
}) {
  return <ProductFeatureIcon glyph={brakeGlyphs[iconKey]} slot={slot} name={pressBrakeIconLabels[iconKey]} />;
}

export function PressBrakeQuoteIcon({ serviceId }: { serviceId: string }) {
  const [glyph, name] = Object.hasOwn(quoteIcons, serviceId)
    ? quoteIcons[serviceId as keyof typeof quoteIcons] : [Wrench, "Wrench"];
  return <ProductFeatureIcon glyph={glyph} slot="quote" name={name} />;
}

export function FoldingFeatureIcon({ icon, slot }: { icon: FoldingIcon; slot: "overview" | "advantage" | "quote" }) {
  const size = { overview: 32, advantage: 64, quote: 28 }[slot];
  // Bundled SVGs carry the exact size, line width and colors of the approved artwork.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/icons/folding-v2/${icon}.svg`} alt="" aria-hidden="true" loading="lazy" width={size} height={size} className={`block ${variants[slot].className}`} data-folding-icon={slot} />;
}
