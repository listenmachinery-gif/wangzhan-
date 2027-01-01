import type { Prisma } from "@prisma/client";
import {
  can,
  ROLES,
  type Principal,
  type RoleKey,
} from "@/lib/auth/permissions";
import { db } from "@/lib/db/client";
import { shouldRunJH25DetailRelease } from "@/lib/deployment/jh25-detail-release-gate";
import { JH25_DEFAULT, JH25_SLUG } from "@/lib/product-detail/jh25";
import {
  createProductDetailDraft,
  productDetailDocument,
} from "@/lib/product-detail/migration";
import { resolvePublishedProductDetail } from "@/lib/product-detail/publication";
import { parsePageDocument } from "@/lib/services/page-service";

const pageSlug = `product-${JH25_SLUG}`;

async function main() {
  const address = new URL(process.env.DATABASE_URL ?? "");
  const local = ["127.0.0.1", "localhost", "[::1]"].includes(address.hostname);
  const preview =
    process.argv.includes("--isolated-preview") &&
    local &&
    decodeURIComponent(address.pathname).endsWith("_test");
  const production =
    process.argv.includes("--publish-production") &&
    !local &&
    shouldRunJH25DetailRelease(process.env);
  if (!preview && !production)
    throw new Error(
      "JH25 provisioning requires an isolated local preview or the official production deployment.",
    );

  const outcome = await db.$transaction(
    async (tx) => {
      const existing = await tx.sitePage.findUnique({ where: { slug: pageSlug } });
      const prior = await tx.product.findUnique({ where: { slug: JH25_SLUG } });
      const category = await tx.productCategory.findUniqueOrThrow({
        where: { slug: "press-machines" },
      });
      if (category.status !== "PUBLISHED" || !category.publishedAt)
        throw new Error(
          "The existing Press Machines category is not published.",
        );
      if (
        prior &&
        (prior.status !== "PUBLISHED" ||
          !prior.publishedAt ||
          prior.categoryId !== category.id ||
          prior.name !== JH25_DEFAULT.copy.heading)
      ) {
        throw new Error(
          "An existing JH25 product differs in name, category or publication status. It has been left unchanged.",
        );
      }
      if (existing) {
        const published = existing.publishedContent
          ? parsePageDocument(existing.publishedContent)
          : null;
        if (
          !prior ||
          existing.status !== "PUBLISHED" ||
          !existing.publishedAt ||
          !resolvePublishedProductDetail(published, JH25_SLUG, prior.id)?.jh25
        ) {
          throw new Error(
            "An existing JH25 CMS record is not the published JH25 page. It has been left unchanged.",
          );
        }
        return { id: existing.id, created: false };
      }

      const editors = await tx.user.findMany({
        where: { isActive: true },
        include: { roles: { include: { role: true } } },
        take: 100,
      });
      const editor = editors
        .map(
          ({ id, email, name, roles }) =>
            ({
              id,
              email,
              name,
              roles: roles
                .map(({ role }) => role.key)
                .filter((key): key is RoleKey =>
                  ROLES.includes(key as RoleKey),
                ),
            }) satisfies Principal,
        )
        .find(
          (principal) =>
            can(principal, "page.write") && can(principal, "page.publish"),
        );
      if (!editor)
        throw new Error(
          "No active user has CMS editing and publishing permission.",
        );
      const { copy, media } = JH25_DEFAULT;
      const hero = media.hero[0];
      const heroModule = {
        eyebrow: copy.eyebrow,
        title: copy.heading,
        intro: copy.intro,
        images: { desktop: hero.src, alt: hero.alt },
        primaryCta: {
          label: "Find your model",
          href: "#technical-specifications",
        },
        secondaryCta: { label: "Request a quote", href: "#request-a-quote" },
      };
      const publishedAt = new Date();
      const product =
        prior ??
        (await tx.product.create({
          data: {
            slug: JH25_SLUG,
            categoryId: category.id,
            name: copy.heading,
            summary: copy.description,
            description: copy.intro,
            position: 200,
            status: "PUBLISHED",
            publishedAt,
            sections: {
              create: { type: "HERO", position: 1, content: heroModule },
            },
          },
        }));
      const draft = createProductDetailDraft({
        productId: product.id,
        slug: JH25_SLUG,
        name: copy.heading,
        summary: copy.description,
        description: copy.intro,
        categoryName: category.name,
        image: hero.src,
        imageAlt: hero.alt,
        modules: [{ type: "HERO", data: heroModule }],
        legacy: {
          highlights: [copy.intro],
          specs: [],
          applications: [],
          options: [],
        },
      });
      const document = parsePageDocument(
        productDetailDocument({
          ...draft,
          migrationStatus: "ready",
          reviewNotes: [],
          jh25: JH25_DEFAULT,
          seo: {
            ...draft.seo,
            title: copy.title,
            description: copy.description,
            robotsIndex: production,
          },
        }),
      );
      if (!resolvePublishedProductDetail(document, JH25_SLUG, product.id))
        throw new Error("The JH25 document is not publishable.");
      const snapshot = document as unknown as Prisma.InputJsonValue;
      const page = await tx.sitePage.create({
        data: {
          name: copy.heading,
          slug: pageSlug,
          pageType: "PRODUCT",
          status: "PUBLISHED",
          draftContent: snapshot,
          publishedContent: snapshot,
          version: 2,
          publishedVersion: 2,
          publishedAt,
          versions: {
            create: [
              {
                version: 1,
                snapshot,
                action: "CREATE",
                createdById: editor.id,
              },
              {
                version: 2,
                snapshot,
                action: "PUBLISH",
                createdById: editor.id,
                publishedAt,
              },
            ],
          },
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: editor.id,
          action: "page.publish",
          entityType: "SitePage",
          entityId: page.id,
          after: {
            slug: pageSlug,
            status: "PUBLISHED",
            version: 2,
            publishedVersion: 2,
          },
        },
      });
      return { id: page.id, created: true };
    },
    { isolationLevel: "Serializable" },
  );
  console.log(
    `JH25 ${production ? "production" : "isolated noindex preview"} ${outcome.created ? "published" : "preserved"}: /products/${JH25_SLUG}\nCMS: /admin/pages/${outcome.id}/edit`,
  );
}

void main()
  .catch((error: unknown) => {
    console.error(
      error instanceof Error
        ? error.message
        : "JH25 preview could not be created.",
    );
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
