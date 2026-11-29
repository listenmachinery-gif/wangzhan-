import { z } from "zod";

import { machineFinderContentSchema, machineFinderCriterionSchema } from "@/lib/machine-finder/config";
import { smartFinderDocumentSchema } from "@/lib/machine-finder/smart-config";

const recordStatus = z.enum(["DRAFT", "VERIFIED", "DISABLED"]);

export const machineFinderAdminSaveSchema = z.object({
  settings: z.object({
    version: z.number().int().positive().nullable(),
    publish: z.boolean(),
    content: machineFinderContentSchema,
  }).strict(),
  product: z.object({
    productId: z.string().min(1),
    version: z.number().int().positive().nullable(),
    enabled: z.boolean(),
    publish: z.boolean(),
    title: z.string().max(240),
    description: z.string().max(2_000),
    imagePath: z.string().max(2_048).refine((value) => !value || (value.startsWith("/") && !value.startsWith("//"))),
    aliases: z.array(z.string().trim().min(1).max(120)).max(100),
    fields: z.array(z.object({
      id: z.string().optional(),
      key: z.string().min(1).max(120).regex(/^[a-z0-9][a-z0-9-]*$/),
      label: z.string().min(1).max(240),
      type: z.enum(["SELECT", "NUMBER", "TEXT"]),
      unit: z.string().max(40),
      operator: z.enum(["EQUALS", "IN", "MAX", "MIN", "RANGE"]),
      required: z.boolean(),
      options: z.array(z.object({ label: z.string().min(1).max(240), value: z.string().min(1).max(240) }).strict()).max(120),
      placeholder: z.string().max(240),
      position: z.number().int().min(0).max(1_000),
      status: recordStatus,
    }).strict()).max(80),
    models: z.array(z.object({
      id: z.string().min(1),
      envelopes: z.array(z.object({
        id: z.string().optional(),
        name: z.string().min(1).max(240),
        status: recordStatus,
        context: z.record(z.string(), z.string()),
        criteria: z.array(machineFinderCriterionSchema).min(1).max(100),
        evidence: z.unknown().optional(),
        priority: z.number().int().min(0).max(10_000),
      }).strict()).max(100),
    }).strict()).max(200),
  }).strict(),
}).strict();

export type MachineFinderAdminSaveInput = z.infer<typeof machineFinderAdminSaveSchema>;

export const smartMachineFinderSaveSchema = z.object({
  scope: z.literal("SMART_FINDER"),
  version: z.number().int().positive().nullable(),
  publish: z.boolean(),
  document: smartFinderDocumentSchema,
}).strict();

export const machineFinderPresentationSaveSchema = z.object({
  scope: z.literal("PRODUCT_PRESENTATION"),
  productId: z.string().min(1),
  version: z.number().int().positive().nullable(),
  enabled: z.boolean(),
  publish: z.boolean(),
  title: z.string().max(240),
  description: z.string().max(2_000),
  imagePath: z.string().max(2_048).refine((value) => !value || (value.startsWith("/") && !value.startsWith("//"))),
  aliases: z.array(z.string().trim().min(1).max(120)).max(100),
}).strict();
