import { z } from "zod";
import { zysContentSchema } from "./zys-schema";

export const ZYST_SLUG = "sheet-and-tube-fiber-laser-cutting-machine";
export const ZYST_MODELS = ["ZYST-3015", "ZYST-4020", "ZYST-6020", "ZYST-6025", "ZYST-8025"] as const;
const measure = z.number().finite().positive();
const caption = z.object({ title: z.string().max(200), description: z.string().max(4000) });

export const zystContentSchema = zysContentSchema.omit({ models: true, power: true, specs: true }).extend({
  models: z.array(z.object({
    id: z.enum(ZYST_MODELS),
    length: measure, width: measure, xTravel: measure, yTravel: measure, acceleration: measure,
  })).length(5).refine((models) => models.every(({ id }, i) => id === ZYST_MODELS[i])),
  limits: z.object({
    z_travel_mm: measure,
    laser_power_min_w: measure, laser_power_max_w: measure,
    max_travel_m_min: measure,
    positioning_accuracy_plus_minus_mm: measure, repeat_positioning_accuracy_plus_minus_mm: measure,
    round_tube_od_min_mm: measure, round_tube_od_max_mm: measure,
    square_tube_side_min_mm: measure, square_tube_side_max_mm: measure,
  }).refine((x) => x.laser_power_min_w <= x.laser_power_max_w &&
    x.round_tube_od_min_mm <= x.round_tube_od_max_mm && x.square_tube_side_min_mm <= x.square_tube_side_max_mm),
  hotspots: z.array(caption).length(3),
});

export type ZystContent = z.infer<typeof zystContentSchema>;
export type ZystModel = ZystContent["models"][number];
export type TubeValues = { profile: "" | "Round" | "Square"; size: string };
export function readTubeProfile(value: string): TubeValues["profile"] {
  return value === "Round" || value === "Square" ? value : "";
}
