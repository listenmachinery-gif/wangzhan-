import type { HydraulicPressBrakeSlug } from "@/lib/product-detail/hydraulic-press-brake-copy";

export const pressBrakeIconKeys = [
  "sliders", "ruler", "move-horizontal", "align-vertical", "compass", "move",
  "list-ordered", "move-vertical", "refresh", "link", "link-2", "monitor",
  "workflow", "history", "panels", "save", "wrench",
] as const;

export type PressBrakeIconKey = (typeof pressBrakeIconKeys)[number];

export const pressBrakeIconLabels: Record<PressBrakeIconKey, string> = {
  sliders: "SlidersHorizontal", ruler: "Ruler", "move-horizontal": "MoveHorizontal",
  "align-vertical": "AlignVerticalJustifyCenter", compass: "DraftingCompass", move: "Move",
  "list-ordered": "ListOrdered", "move-vertical": "MoveVertical", refresh: "RefreshCw",
  link: "Link", "link-2": "Link2", monitor: "MonitorCog", workflow: "Workflow",
  history: "History", panels: "PanelsTopLeft", save: "Save", wrench: "Wrench",
};

type IconMap = Readonly<Record<string, PressBrakeIconKey>>;
type IconSlots = { hero: IconMap; overview: IconMap; advantages: IconMap };

export const pressBrakeIcons: Record<HydraulicPressBrakeSlug, IconSlots> = {
  "electro-hydraulic-servo-cnc-press-brake": {
    hero: { "Y1/Y2 Synchronization": "align-vertical", "Linear Scale Feedback": "ruler", "CNC Backgauge": "move-horizontal" },
    overview: { "Independent Y1/Y2 Control": "sliders", "Linear Scale Feedback": "ruler", "Programmable Backgauge": "move-horizontal" },
    advantages: {
      "Y1/Y2 Synchronization": "align-vertical", "Consistent Bend Angles": "compass",
      "Multi-Axis Backgauge": "move", "Multi-Step CNC Bending": "list-ordered",
      "Controlled Ram Travel": "move-vertical", "Faster Changeovers": "refresh",
    },
  },
  "torsion-bar-cnc-press-brake": {
    hero: { "Torsion Bar Synchronization": "link", "Standard TP10S Control": "monitor", "Multi-Step Bending": "list-ordered" },
    overview: { "Torsion Bar Synchronization": "link-2", "Standard TP10S Control": "monitor", "Multi-Step Bending": "list-ordered" },
    advantages: {
      "Torsion Bar Synchronization": "link", "TP10S Angle Programming": "compass",
      "CNC Backgauge Positioning": "move-horizontal", "Multi-Step CNC Bending": "workflow",
      "Faster Setup for Repeat Jobs": "history", "Panel and Channel Forming": "panels",
    },
  },
  "nc-hydraulic-press-brake": {
    hero: { "E21 NC Control": "save", "Motorized Backgauge": "move-horizontal", "Adjustable Bend Depth": "move-vertical" },
    overview: { "E21 Program Recall": "save", "Motorized X-Axis Backgauge": "move-horizontal", "Y-Axis Depth Stop": "move-vertical" },
    advantages: {
      "Repeatable Flange Lengths": "ruler", "Adjustable Bend Depth": "move-vertical",
      "Two-Step Channel Bending": "list-ordered", "Faster Repeat Setups": "history",
      "Tooling for Different Profiles": "wrench", "Long-Part Angle Correction": "sliders",
    },
  },
};

export function pressBrakeIconFor(slots: IconMap, label: string, fallback: PressBrakeIconKey): PressBrakeIconKey {
  return Object.hasOwn(slots, label) ? slots[label] : fallback;
}
