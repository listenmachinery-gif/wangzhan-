import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

import { defaultMachineFinderContent } from "../lib/machine-finder/config";
import { DEFAULT_SMART_FINDER_DOCUMENT } from "../lib/machine-finder/smart-config";

const apply = process.argv.includes("--apply");
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required.");
const database = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

function fieldKey(name: string, index: number) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `field-${index + 1}`;
}

async function main() {
  const products = await database.product.findMany({
    where: { status: { not: "ARCHIVED" } },
    select: {
      id: true, name: true, slug: true,
      machineFinderConfig: { select: { id: true, updatedAt: true } },
      models: { where: { active: true }, select: { values: { select: { field: { select: { name: true, unit: true, valueType: true } } } } } },
    },
    orderBy: [{ category: { position: "asc" } }, { position: "asc" }],
  });
  const pending = products.filter((product) => !product.machineFinderConfig);
  const existing = products.length - pending.length;
  console.log(JSON.stringify({ mode: apply ? "apply" : "dry-run", catalogueProducts: products.length, existingConfigs: existing, pendingConfigs: pending.length, products: pending.map(({ slug, name }) => ({ slug, name })) }, null, 2));
  if (!apply) {
    console.log("Dry run only. Re-run with --apply to create missing draft configs without changing existing configs.");
    return;
  }
  await database.$transaction(async (transaction) => {
    await transaction.machineFinderSettings.upsert({
      where: { key: "products" },
      create: { key: "products", draftContent: defaultMachineFinderContent },
      update: {},
    });
    await transaction.machineFinderSettings.upsert({
      where: { key: "smart-products" },
      create: {
        key: "smart-products",
        draftContent: DEFAULT_SMART_FINDER_DOCUMENT,
        publishedContent: DEFAULT_SMART_FINDER_DOCUMENT,
        status: "PUBLISHED",
        publishedVersion: 1,
        publishedAt: new Date(),
      },
      update: {},
    });
    for (const product of pending) {
      const uniqueFields = new Map<string, { name: string; unit: string; valueType: string }>();
      for (const model of product.models) for (const value of model.values) uniqueFields.set(value.field.name, { name: value.field.name, unit: value.field.unit ?? "", valueType: value.field.valueType });
      await transaction.machineFinderProductConfig.create({
        data: {
          productId: product.id,
          enabled: false,
          status: "DRAFT",
          fields: {
            create: Array.from(uniqueFields.values()).map((field, index) => ({
              key: fieldKey(field.name, index), label: field.name, type: field.valueType === "NUMBER" ? "NUMBER" : "TEXT", unit: field.unit,
              operator: "EQUALS", options: [], placeholder: "", position: index, status: "DRAFT",
            })),
          },
        },
      });
    }
  });
  console.log(`Created ${pending.length} draft Machine Finder product configs. Existing configs were not modified.`);
}

main().finally(() => database.$disconnect());
