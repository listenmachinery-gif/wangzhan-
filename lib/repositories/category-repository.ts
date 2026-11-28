import type { PrismaClient } from "@prisma/client";

import { db } from "@/lib/db/client";

type RepositoryOptions = { database?: PrismaClient };

const categorySelect = {
  id: true,
  slug: true,
  name: true,
  summary: true,
  description: true,
  position: true,
  publishedAt: true,
} as const;

export async function listPublishedCategories(options: RepositoryOptions = {}) {
  const database = options.database ?? db;
  return database.productCategory.findMany({
    where: { status: "PUBLISHED", publishedAt: { not: null } },
    select: {
      ...categorySelect,
      products: {
        where: { status: "PUBLISHED", publishedAt: { not: null } },
        select: {
          id: true,
          slug: true,
          name: true,
          summary: true,
          description: true,
          position: true,
          publishedAt: true,
          machineFinderConfig: {
            select: {
              enabled: true,
              status: true,
              title: true,
              description: true,
              imagePath: true,
              fields: {
                where: { status: "VERIFIED" },
                select: { id: true, key: true, label: true, type: true, unit: true, required: true, options: true, placeholder: true, position: true },
                orderBy: [{ position: "asc" }, { id: "asc" }],
              },
            },
          },
          models: {
            where: { active: true },
            select: {
              id: true,
              name: true,
              sku: true,
              capabilityEnvelopes: {
                where: { status: "VERIFIED" },
                select: { id: true, status: true, context: true, criteria: true, priority: true },
                orderBy: [{ priority: "asc" }, { id: "asc" }],
              },
              values: {
                select: { value: true, field: { select: { name: true, unit: true } } },
              },
            },
            orderBy: [{ position: "asc" }, { name: "asc" }],
          },
          sections: {
            where: { type: "HERO", visible: true },
            select: { content: true },
            take: 1,
          },
        },
        orderBy: [{ position: "asc" }, { slug: "asc" }],
      },
    },
    orderBy: [{ position: "asc" }, { slug: "asc" }],
  });
}

export async function getPublishedCategoryBySlug(slug: string, options: RepositoryOptions = {}) {
  const database = options.database ?? db;
  return database.productCategory.findFirst({
    where: { slug, status: "PUBLISHED", publishedAt: { not: null } },
    select: {
      ...categorySelect,
      products: {
        where: { status: "PUBLISHED", publishedAt: { not: null } },
        select: {
          id: true,
          slug: true,
          name: true,
          summary: true,
          description: true,
          position: true,
          publishedAt: true,
          machineFinderConfig: {
            select: {
              enabled: true,
              status: true,
              title: true,
              description: true,
              imagePath: true,
              fields: {
                where: { status: "VERIFIED" },
                select: { id: true, key: true, label: true, type: true, unit: true, required: true, options: true, placeholder: true, position: true },
                orderBy: [{ position: "asc" }, { id: "asc" }],
              },
            },
          },
          models: {
            where: { active: true },
            select: {
              id: true,
              name: true,
              sku: true,
              capabilityEnvelopes: {
                where: { status: "VERIFIED" },
                select: { id: true, status: true, context: true, criteria: true, priority: true },
                orderBy: [{ priority: "asc" }, { id: "asc" }],
              },
              values: {
                select: { value: true, field: { select: { name: true, unit: true } } },
              },
            },
            orderBy: [{ position: "asc" }, { name: "asc" }],
          },
          sections: {
            where: { type: "HERO", visible: true },
            select: { content: true },
            take: 1,
          },
        },
        orderBy: [{ position: "asc" }, { slug: "asc" }],
      },
    },
  });
}
