import "server-only";

import { Prisma, type PrismaClient } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { can, type Principal } from "@/lib/auth/permissions";
import { db } from "@/lib/db/client";
import { defaultMachineFinderContent, machineFinderContentSchema } from "@/lib/machine-finder/config";
import { machineFinderAdminSaveSchema, machineFinderPresentationSaveSchema, smartMachineFinderSaveSchema } from "@/lib/machine-finder/admin-schema";
import { DEFAULT_SMART_FINDER_DOCUMENT, smartFinderDocumentSchema } from "@/lib/machine-finder/smart-config";
import { normalizeMachineFinderText } from "@/lib/machine-finder/search";

export class MachineFinderAdminError extends Error {}
export class MachineFinderAdminConflictError extends MachineFinderAdminError {}
export class MachineFinderAdminValidationError extends MachineFinderAdminError {}

export class MachineFinderAdminService {
  constructor(private readonly database: PrismaClient = db) {}

  async get(principal: Principal) {
    if (!can(principal, "specification.read")) throw new MachineFinderAdminError("Missing specification.read permission.");
    const [settings, smartSettings, products, aliases, events] = await Promise.all([
      this.database.machineFinderSettings.findUnique({ where: { key: "products" } }),
      this.database.machineFinderSettings.findUnique({ where: { key: "smart-products" } }),
      this.database.product.findMany({
        where: { status: { not: "ARCHIVED" } },
        select: {
          id: true, name: true, slug: true, status: true, position: true,
          category: { select: { id: true, name: true, slug: true } },
          machineFinderConfig: { include: { fields: { orderBy: [{ position: "asc" }, { id: "asc" }] } } },
          models: { where: { active: true }, select: { id: true, name: true, sku: true, position: true, capabilityEnvelopes: { orderBy: [{ priority: "asc" }, { id: "asc" }] } }, orderBy: [{ position: "asc" }, { name: "asc" }] },
        },
        orderBy: [{ category: { position: "asc" } }, { position: "asc" }, { name: "asc" }],
      }),
      this.database.machineSearchAlias.findMany({ where: { targetType: "PRODUCT" }, orderBy: [{ position: "asc" }, { alias: "asc" }] }),
      this.database.machineFinderEvent.findMany({ select: { id: true, type: true, categoryKey: true, productId: true, modelId: true, query: true, result: true, occurredAt: true }, orderBy: { occurredAt: "desc" }, take: 50 }),
    ]);
    const content = machineFinderContentSchema.safeParse(settings?.draftContent);
    const smartDocument = smartFinderDocumentSchema.safeParse(smartSettings?.draftContent);
    const aliasesByProduct = new Map<string, string[]>();
    for (const alias of aliases) (aliasesByProduct.get(alias.targetId) ?? aliasesByProduct.set(alias.targetId, []).get(alias.targetId)!).push(alias.alias);
    return {
      settings: { version: settings?.version ?? null, content: content.success ? content.data : defaultMachineFinderContent, published: settings?.status === "PUBLISHED" },
      smartSettings: { version: smartSettings?.version ?? null, document: smartDocument.success ? smartDocument.data : DEFAULT_SMART_FINDER_DOCUMENT, published: smartSettings?.status === "PUBLISHED" },
      products: products.map((product) => ({ ...product, aliases: aliasesByProduct.get(product.id) ?? [] })),
      events,
    };
  }

  async saveSmart(principal: Principal, rawInput: unknown) {
    if (!can(principal, "specification.write")) throw new MachineFinderAdminError("Missing specification.write permission.");
    const parsed = smartMachineFinderSaveSchema.safeParse(rawInput);
    if (!parsed.success) throw new MachineFinderAdminValidationError(parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; "));
    const input = parsed.data;
    const relationProductIds = Array.from(new Set(input.document.dimensions.flatMap((dimension) => dimension.options.flatMap((option) => [...option.productIds, ...option.unsupportedProductIds]))));
    const result = await this.database.$transaction(async (transaction) => {
      const [current, existingProducts] = await Promise.all([
        transaction.machineFinderSettings.findUnique({ where: { key: "smart-products" } }),
        relationProductIds.length ? transaction.product.findMany({ where: { id: { in: relationProductIds }, status: { not: "ARCHIVED" } }, select: { id: true } }) : Promise.resolve([]),
      ]);
      if (current && input.version !== current.version) throw new MachineFinderAdminConflictError("Smart Machine Finder settings changed. Reload before saving.");
      if (existingProducts.length !== relationProductIds.length) throw new MachineFinderAdminValidationError("One or more product relations are missing or archived.");
      const document = input.document as Prisma.InputJsonValue;
      const settings = current
        ? await transaction.machineFinderSettings.update({
            where: { id: current.id },
            data: { draftContent: document, ...(input.publish ? { status: "PUBLISHED" as const, publishedContent: document, publishedAt: new Date(), publishedVersion: current.version + 1 } : {}), version: { increment: 1 } },
          })
        : await transaction.machineFinderSettings.create({ data: { key: "smart-products", draftContent: document, status: input.publish ? "PUBLISHED" : "DRAFT", publishedContent: input.publish ? document : Prisma.JsonNull, publishedAt: input.publish ? new Date() : null, publishedVersion: input.publish ? 1 : null } });
      await transaction.auditLog.create({ data: { actorId: principal.id, action: input.publish ? "smart-machine-finder.publish" : "smart-machine-finder.save", entityType: "MachineFinderSettings", entityId: settings.id, before: current ? { version: current.version } : Prisma.JsonNull, after: { version: settings.version, dimensions: input.document.dimensions.length } } });
      return { settingsVersion: settings.version };
    });
    revalidatePath("/products");
    revalidatePath("/admin/machine-finder");
    return result;
  }

  async savePresentation(principal: Principal, rawInput: unknown) {
    if (!can(principal, "specification.write")) throw new MachineFinderAdminError("Missing specification.write permission.");
    const parsed = machineFinderPresentationSaveSchema.safeParse(rawInput);
    if (!parsed.success) throw new MachineFinderAdminValidationError(parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; "));
    const input = parsed.data;
    const result = await this.database.$transaction(async (transaction) => {
      const [product, current] = await Promise.all([
        transaction.product.findUnique({ where: { id: input.productId }, select: { id: true } }),
        transaction.machineFinderProductConfig.findUnique({ where: { productId: input.productId } }),
      ]);
      if (!product) throw new MachineFinderAdminValidationError("Product not found.");
      if (current && input.version !== current.version) throw new MachineFinderAdminConflictError("Product presentation changed. Reload before saving.");
      const config = current
        ? await transaction.machineFinderProductConfig.update({ where: { id: current.id }, data: { enabled: input.enabled, status: input.publish ? "PUBLISHED" : "DRAFT", title: input.title || null, description: input.description || null, imagePath: input.imagePath || null, publishedAt: input.publish ? new Date() : null, version: { increment: 1 } } })
        : await transaction.machineFinderProductConfig.create({ data: { productId: input.productId, enabled: input.enabled, status: input.publish ? "PUBLISHED" : "DRAFT", title: input.title || null, description: input.description || null, imagePath: input.imagePath || null, publishedAt: input.publish ? new Date() : null } });
      await transaction.machineSearchAlias.deleteMany({ where: { targetType: "PRODUCT", targetId: input.productId } });
      const uniqueAliases = Array.from(new Map(input.aliases.map((alias) => [normalizeMachineFinderText(alias), alias])).entries()).filter(([normalized]) => normalized);
      if (uniqueAliases.length) await transaction.machineSearchAlias.createMany({ data: uniqueAliases.map(([normalizedAlias, alias], position) => ({ targetType: "PRODUCT", targetId: input.productId, alias, normalizedAlias, status: input.publish ? "VERIFIED" : "DRAFT", position })) });
      await transaction.auditLog.create({ data: { actorId: principal.id, action: input.publish ? "machine-finder-product.publish" : "machine-finder-product.save", entityType: "MachineFinderProductConfig", entityId: config.id, before: current ? { version: current.version } : Prisma.JsonNull, after: { version: config.version, productId: input.productId } } });
      return { productVersion: config.version };
    });
    revalidatePath("/products");
    revalidatePath("/admin/machine-finder");
    return result;
  }

  async save(principal: Principal, rawInput: unknown) {
    if (!can(principal, "specification.write")) throw new MachineFinderAdminError("Missing specification.write permission.");
    const parsed = machineFinderAdminSaveSchema.safeParse(rawInput);
    if (!parsed.success) throw new MachineFinderAdminValidationError(parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; "));
    const input = parsed.data;
    const result = await this.database.$transaction(async (transaction) => {
      const [currentSettings, currentConfig, productModels] = await Promise.all([
        transaction.machineFinderSettings.findUnique({ where: { key: "products" } }),
        transaction.machineFinderProductConfig.findUnique({ where: { productId: input.product.productId } }),
        transaction.productModel.findMany({ where: { productId: input.product.productId }, select: { id: true } }),
      ]);
      if (currentSettings && input.settings.version !== currentSettings.version) throw new MachineFinderAdminConflictError("Global Machine Finder settings changed. Reload before saving.");
      if (currentConfig && input.product.version !== currentConfig.version) throw new MachineFinderAdminConflictError("Product Machine Finder config changed. Reload before saving.");
      const modelIds = new Set(productModels.map((model) => model.id));
      if (input.product.models.some((model) => !modelIds.has(model.id))) throw new MachineFinderAdminValidationError("A model does not belong to the selected product.");

      const settings = currentSettings
        ? await transaction.machineFinderSettings.update({
            where: { id: currentSettings.id },
            data: {
              draftContent: input.settings.content,
              ...(input.settings.publish ? { status: "PUBLISHED" as const, publishedContent: input.settings.content, publishedAt: new Date(), publishedVersion: currentSettings.version + 1 } : {}),
              version: { increment: 1 },
            },
          })
        : await transaction.machineFinderSettings.create({
            data: {
              key: "products",
              draftContent: input.settings.content,
              status: input.settings.publish ? "PUBLISHED" : "DRAFT",
              publishedContent: input.settings.publish ? input.settings.content : Prisma.JsonNull,
              publishedAt: input.settings.publish ? new Date() : null,
              publishedVersion: input.settings.publish ? 1 : null,
            },
          });

      const config = currentConfig
        ? await transaction.machineFinderProductConfig.update({
            where: { id: currentConfig.id },
            data: { enabled: input.product.enabled, status: input.product.publish ? "PUBLISHED" : "DRAFT", title: input.product.title || null, description: input.product.description || null, imagePath: input.product.imagePath || null, publishedAt: input.product.publish ? new Date() : null, version: { increment: 1 } },
          })
        : await transaction.machineFinderProductConfig.create({
            data: { productId: input.product.productId, enabled: input.product.enabled, status: input.product.publish ? "PUBLISHED" : "DRAFT", title: input.product.title || null, description: input.product.description || null, imagePath: input.product.imagePath || null, publishedAt: input.product.publish ? new Date() : null },
          });

      await transaction.machineSelectionField.deleteMany({ where: { configId: config.id } });
      if (input.product.fields.length) await transaction.machineSelectionField.createMany({ data: input.product.fields.map((field, index) => ({ configId: config.id, key: field.key, label: field.label, type: field.type, unit: field.unit, operator: field.operator, required: field.required, options: field.options, placeholder: field.placeholder, position: index, status: field.status })) });
      await transaction.machineSearchAlias.deleteMany({ where: { targetType: "PRODUCT", targetId: input.product.productId } });
      const uniqueAliases = Array.from(new Map(input.product.aliases.map((alias) => [normalizeMachineFinderText(alias), alias])).entries()).filter(([normalized]) => normalized);
      if (uniqueAliases.length) await transaction.machineSearchAlias.createMany({ data: uniqueAliases.map(([normalizedAlias, alias], position) => ({ targetType: "PRODUCT", targetId: input.product.productId, alias, normalizedAlias, status: input.product.publish ? "VERIFIED" : "DRAFT", position })) });

      for (const model of input.product.models) {
        for (const envelope of model.envelopes) {
          await transaction.machineCapabilityEnvelope.upsert({
            where: { modelId_name: { modelId: model.id, name: envelope.name } },
            create: { modelId: model.id, name: envelope.name, context: envelope.context, criteria: envelope.criteria, status: envelope.status, evidence: envelope.evidence === undefined ? undefined : envelope.evidence as Prisma.InputJsonValue, priority: envelope.priority, verifiedAt: envelope.status === "VERIFIED" ? new Date() : null },
            update: { context: envelope.context, criteria: envelope.criteria, status: envelope.status, evidence: envelope.evidence === undefined ? undefined : envelope.evidence as Prisma.InputJsonValue, priority: envelope.priority, verifiedAt: envelope.status === "VERIFIED" ? new Date() : null, version: { increment: 1 } },
          });
        }
      }
      await transaction.auditLog.create({ data: { actorId: principal.id, action: input.product.publish ? "machine-finder.publish" : "machine-finder.save", entityType: "MachineFinderProductConfig", entityId: config.id, before: currentConfig ? { version: currentConfig.version } : Prisma.JsonNull, after: { version: config.version, productId: input.product.productId } } });
      return { settingsVersion: settings.version, productVersion: config.version };
    });
    revalidatePath("/products");
    revalidatePath("/admin/machine-finder");
    return result;
  }
}
