import { z } from "zod";

export const machineFinderEventSchema = z.object({
  eventKey: z.string().min(8).max(120),
  type: z.enum([
    "CATEGORY_SELECT", "NAME_SEARCH", "PRODUCT_SELECT", "MATCH", "NO_MATCH", "ENGINEERING_REVIEW", "QUOTE_CLICK",
    "SEARCH", "DIMENSION_SELECT", "OPTION_SELECT", "MATCH_RESULTS", "PRODUCT_CLICK",
  ]),
  categoryKey: z.string().max(80).optional(),
  productId: z.string().max(120).optional(),
  modelId: z.string().max(120).optional(),
  query: z.string().max(240).optional(),
  input: z.record(z.string(), z.union([z.string().max(240), z.number(), z.boolean()])).optional(),
  result: z.record(z.string(), z.union([z.string().max(240), z.number(), z.boolean(), z.null()])).optional(),
}).strict();

export type MachineFinderEventInput = z.infer<typeof machineFinderEventSchema>;

export function trackMachineFinderEvent(event: Omit<MachineFinderEventInput, "eventKey">) {
  if (typeof window === "undefined") return;
  const eventKey = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  void fetch("/api/machine-finder/events", {
    method: "POST",
    headers: { "content-type": "application/json" },
    keepalive: true,
    body: JSON.stringify({ ...event, eventKey }),
  }).catch(() => undefined);
}
