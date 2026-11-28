import { z } from "zod";

export const machineFinderCriterionSchema = z.object({
  fieldKey: z.string().min(1).max(120),
  operator: z.enum(["EQUALS", "IN", "MAX", "MIN", "RANGE"]),
  value: z.union([z.string(), z.number(), z.boolean(), z.array(z.string()), z.array(z.number())]),
  unit: z.string().max(40).default(""),
}).strict();

export const machineCapabilityEnvelopeSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["DRAFT", "VERIFIED", "DISABLED"]),
  context: z.record(z.string(), z.string()),
  criteria: z.array(machineFinderCriterionSchema).min(1),
  priority: z.number().int().min(0).default(0),
}).strict();

export const machineSelectionFieldOptionsSchema = z.array(z.object({
  label: z.string().min(1).max(240),
  value: z.string().min(1).max(240),
}).strict()).max(120);

export const machineFinderContentSchema = z.object({
  eyebrow: z.string().min(1).max(120),
  title: z.string().min(1).max(240),
  accent: z.string().min(1).max(120),
  description: z.string().max(600),
  searchPlaceholder: z.string().min(1).max(240),
  searchButtonLabel: z.string().min(1).max(80),
  nameTabLabel: z.string().min(1).max(80),
  specificationsTabLabel: z.string().min(1).max(80),
  machineTypeLabel: z.string().min(1).max(80),
  matchButtonLabel: z.string().min(1).max(80),
  reviewTitle: z.string().min(1).max(120),
  reviewDescription: z.string().max(600),
  reviewButtonLabel: z.string().min(1).max(120),
}).strict();

export type MachineFinderContent = z.infer<typeof machineFinderContentSchema>;

export const defaultMachineFinderContent: MachineFinderContent = {
  eyebrow: "INTELLIGENT MACHINE FINDER",
  title: "Find the Right Machine.",
  accent: "Faster.",
  description: "Search by machine name or configure your production requirements.",
  searchPlaceholder: "Enter a machine name, model or series...",
  searchButtonLabel: "Find Machine",
  nameTabLabel: "Search by Name",
  specificationsTabLabel: "Select by Specifications",
  machineTypeLabel: "Machine Type",
  matchButtonLabel: "Find Matching Models",
  reviewTitle: "Engineering Review Required",
  reviewDescription: "No verified model can be recommended from the current published capability records. Our engineers will confirm the correct configuration.",
  reviewButtonLabel: "Request Engineering Review",
};
