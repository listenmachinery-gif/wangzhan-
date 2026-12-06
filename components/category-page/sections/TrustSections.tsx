import Image from "next/image";
import Link from "next/link";
import { ArrowRight, LifeBuoy, Settings2 } from "lucide-react";

import { InquiryForm } from "@/components/InquiryForm";
import { CategoryStoryBrowser } from "@/components/category-page/CategoryInteractive";
import { CategoryFaqExplorer } from "@/components/category-page/CategoryFaqExplorer";
import { CategorySection, SectionHeader, emptyMediaClass } from "@/components/category-page/SectionPrimitives";
import type { CategoryPageRenderContext } from "@/lib/category-page/context";
import type { PageNode } from "@/lib/page-builder/schema";
import type { CategoryFaqContent, CategoryGlobalStoriesContent, CategoryInquiryContent, CategoryResourcesContent } from "@/lib/category-page/types";
import { toPublicCategoryFaqContent } from "@/lib/category-page/shearing-faq";

export function CategoryGlobalStoriesSection({ node, content, context }: { node: PageNode; content: CategoryGlobalStoriesContent; context: CategoryPageRenderContext }) {
  const items = content.sourceMode === "AUTO" ? context.shippingHighlights.map((item) => ({ id: item.id, kind: "SHIPMENTS" as const, title: item.title, description: item.summary, country: item.countryCode, equipment: item.equipmentName, date: item.shipmentDate, image: item.image, imageAlt: item.imageAlt, href: `/shipping-highlights/${item.slug}` })) : content.manualItems.map((item) => ({ ...item, kind: item.quote ? "REVIEWS" as const : "STORIES" as const }));
  return <CategorySection node={node} anchorId={content.anchorId}><div className="categoryPageShell"><SectionHeader eyebrow={content.eyebrow} title={content.title} description={content.description} />{content.stats.length ? <dl className="mt-10 grid gap-px overflow-hidden border border-neutral-200 bg-neutral-200 sm:grid-cols-2 lg:grid-cols-4">{content.stats.map((stat) => <div key={stat.id} className="bg-white p-6"><dt className="text-xs uppercase tracking-[.14em] text-neutral-500">{stat.label}</dt><dd className="mt-2 text-3xl font-semibold">{stat.value}</dd></div>)}</dl> : null}<CategoryStoryBrowser items={items} tabs={content.tabs} pageSize={content.pageSize} showFilters={content.showFilters} /></div></CategorySection>;
}

export function CategoryFaqSection({ node, content }: { node: PageNode; content: CategoryFaqContent }) {
  const publicContent = toPublicCategoryFaqContent(content);
  return <CategorySection node={node} anchorId={content.anchorId}><div className="categoryPageShell"><div className="max-w-5xl"><p className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[.12em] text-[#59616A]"><span className="h-5 w-[3px] bg-[#80C900]" aria-hidden="true" />{content.eyebrow}</p><h2 className="mt-5 text-[clamp(2.35rem,4vw,3.25rem)] font-semibold leading-[1.08] tracking-[-.03em] text-[#22262B]">{content.title}</h2><p className="mt-2 text-xl font-semibold text-[#59616A] sm:text-2xl">{content.subtitle}</p><p className="mt-4 max-w-5xl text-base font-normal leading-7 text-[#59616A]">{content.description}</p></div><CategoryFaqExplorer content={publicContent} /></div></CategorySection>;
}

export function CategoryResourcesSection({ node, content }: { node: PageNode; content: CategoryResourcesContent }) {
  return <CategorySection node={node} anchorId={content.anchorId}><div className="categoryPageShell"><SectionHeader eyebrow={content.eyebrow} title={content.title} description={content.description} /><div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{content.items.map((item) => <Link key={item.id} href={item.href} className="categoryPageCard categoryPageCardLink overflow-hidden"><div className={`categoryPageMedia aspect-[16/9] ${emptyMediaClass(item.image)}`}>{item.image ? <Image src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1280px) 32vw, (min-width: 768px) 50vw, 100vw" className="!object-cover" /> : null}</div><div className="p-6"><p className="text-xs font-semibold uppercase tracking-[.14em] text-[#5F9500]">{item.type}</p><h3 className="mt-3 text-xl font-semibold">{item.title}</h3><p className="mt-3 text-sm leading-7 text-neutral-600">{item.description}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold">Open Resource<ArrowRight size={15} /></span></div></Link>)}</div>{content.items.length === 0 ? <p className="mt-10 border border-dashed border-neutral-300 bg-white p-10 text-center text-neutral-600">No published resources are available yet.</p> : null}</div></CategorySection>;
}

export function CategoryInquirySection({ node, content, context }: { node: PageNode; content: CategoryInquiryContent; context: CategoryPageRenderContext }) {
  return <CategorySection node={node} anchorId={content.anchorId}><div className="categoryPageShell grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-start"><div><SectionHeader eyebrow={content.eyebrow} title={content.title} description={content.description} light /><div className="mt-9 grid gap-4 sm:grid-cols-2">{content.services.map((service, index) => <article key={service.id} className="border border-white/15 bg-white/[.04] p-5"><div className="flex items-center gap-3 text-[#80C900]">{index % 2 ? <Settings2 size={19} /> : <LifeBuoy size={19} />}<span className="text-xs font-semibold tabular-nums">{String(index + 1).padStart(2, "0")}</span></div><h3 className="mt-4 font-semibold text-white">{service.title}</h3><p className="mt-2 text-sm leading-6 text-white/60">{service.description}</p></article>)}</div></div><InquiryForm productCategories={context.productCategories} productOptions={[context.category.name, ...context.products.map((product) => product.name)]} inquiryContext={{ categorySlug: context.category.slug, categoryName: context.category.name }} eyebrow="Project Requirements" heading="Tell us about your production." description="Your selected category is included so our team can route the inquiry to the appropriate application engineer." submitLabel={content.submitLabel} headingLevel="h3" /></div></CategorySection>;
}
