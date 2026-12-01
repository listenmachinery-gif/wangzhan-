import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Play } from "lucide-react";

import { CategoryProductQuoteButton, CategoryVideoDialog } from "@/components/category-page/CategoryInteractive";
import { CategorySection, SectionHeader, emptyMediaClass } from "@/components/category-page/SectionPrimitives";
import type { CategoryPageRenderContext } from "@/lib/category-page/context";
import type { PageNode } from "@/lib/page-builder/schema";
import type { CategoryHeroContent, CategoryOverviewContent, CategoryProductSeriesContent } from "@/lib/category-page/types";

export function CategoryHeroSection({ node, content }: { node: PageNode; content: CategoryHeroContent }) {
  const heroImage = content.image || content.backgroundImage;
  return <CategorySection node={node} anchorId={content.anchorId} className="relative isolate overflow-hidden bg-[#202328] text-white">
    {content.backgroundImage ? <Image src={content.backgroundImage} alt="" fill priority sizes="100vw" className="-z-30 object-cover" /> : null}
    <div className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,rgba(18,21,24,.98)_0%,rgba(18,21,24,.88)_45%,rgba(18,21,24,.3)_100%)]" />
    <div className="categoryPageShell grid min-h-[inherit] items-center gap-10 lg:grid-cols-[.86fr_1.14fr]">
      <div className="relative z-10 py-12 lg:py-20">
        <p data-page-text="categoryLabel" className="categoryPageEyebrow !text-[#80C900]">{content.categoryLabel}</p>
        <h1 data-page-text="title" className="mt-6 max-w-3xl text-4xl font-semibold leading-[1.02] tracking-[-.04em] sm:text-6xl xl:text-7xl">{content.title}{content.highlight ? <><br /><span className="text-[#80C900]">{content.highlight}</span></> : null}</h1>
        <p data-page-text="description" className="mt-7 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">{content.description}</p>
        <div className="mt-9 flex flex-wrap gap-3"><Link href={content.primaryHref || "#get-a-quote"} className="inline-flex min-h-12 items-center gap-3 bg-[#80C900] px-6 text-sm font-semibold text-[#15191d] transition hover:bg-[#91df12]">{content.primaryLabel}<ArrowRight size={16} /></Link>{content.videoUrl ? <CategoryVideoDialog label={content.secondaryLabel || "Watch video"} videoUrl={content.videoUrl} /> : null}</div>
        {content.stats.length ? <dl className="mt-12 grid max-w-2xl grid-cols-2 gap-6 border-t border-white/20 pt-7 sm:grid-cols-4">{content.stats.map((stat) => <div key={stat.id}><dt className="text-xs uppercase tracking-[.14em] text-white/55">{stat.label}</dt><dd className="mt-2 text-2xl font-semibold">{stat.value}</dd></div>)}</dl> : null}
      </div>
      <div className={`categoryPageMedia relative min-h-[360px] self-stretch bg-transparent sm:min-h-[500px] ${emptyMediaClass(heroImage)}`}>{heroImage ? <Image src={heroImage} alt={content.imageAlt} fill priority sizes="(min-width: 1024px) 56vw, 100vw" className="!object-contain !object-bottom p-4 lg:p-8" /> : null}</div>
    </div>
  </CategorySection>;
}

export function CategoryOverviewSection({ node, content }: { node: PageNode; content: CategoryOverviewContent }) {
  return <CategorySection node={node} anchorId={content.anchorId}><div className="categoryPageShell"><SectionHeader eyebrow={content.eyebrow} title={content.title} description={content.description} /><div className="mt-12 grid gap-10 lg:grid-cols-[.92fr_1.08fr] lg:items-start"><div className={`categoryPageMedia aspect-[4/3] ${emptyMediaClass(content.image)}`}>{content.image ? <Image src={content.image} alt={content.imageAlt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="p-5" /> : null}</div><div className="grid gap-8"><div><h3 className="text-xl font-semibold">Definition</h3><p className="mt-3 text-base leading-8 text-neutral-600">{content.definition}</p></div><div><h3 className="text-xl font-semibold">Working Principle</h3><p className="mt-3 text-base leading-8 text-neutral-600">{content.workingPrinciple}</p></div>{content.applications.length ? <div><h3 className="text-xl font-semibold">Typical Applications</h3><ul className="mt-4 grid gap-3 sm:grid-cols-2">{content.applications.map((item) => <li key={item} className="flex gap-3 text-sm leading-6 text-neutral-700"><CheckCircle2 size={17} className="mt-1 shrink-0 text-[#5F9500]" />{item}</li>)}</ul></div> : null}{content.facts.length ? <dl className="grid grid-cols-2 gap-px overflow-hidden border border-neutral-200 bg-neutral-200">{content.facts.map((fact) => <div key={fact.id} className="bg-white p-4"><dt className="text-xs uppercase tracking-[.12em] text-neutral-500">{fact.label}</dt><dd className="mt-2 font-semibold">{fact.value}</dd></div>)}</dl> : null}</div></div></div></CategorySection>;
}

export function CategoryProductSeriesSection({ node, content, context }: { node: PageNode; content: CategoryProductSeriesContent; context: CategoryPageRenderContext }) {
  const items = content.sourceMode === "AUTO" ? context.products.map((product) => ({
    id: product.id, productId: product.id, productSlug: product.slug, name: product.name,
    subtitle: context.category.name, description: product.summary, image: product.image,
    imageAlt: `${product.name} by ZYRON`, href: `/products/${product.slug}`,
    label: context.category.capability, highlights: [] as string[], videoUrl: "",
  })) : content.manualItems.map((item) => ({
    ...item,
    productSlug: item.href.startsWith("/products/") ? item.href.slice("/products/".length).split(/[?#]/)[0] : "",
  }));
  return <CategorySection node={node} anchorId={content.anchorId}><div className="categoryPageShell"><SectionHeader eyebrow={content.eyebrow} title={content.title} description={content.description} /><div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{items.map((item) => <article key={item.id} data-category-product-card className="categoryPageCard categoryPageCardLink group relative overflow-hidden"><div className={`categoryPageMedia aspect-[4/3] ${emptyMediaClass(item.image)}`}>{item.image ? <Image src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1280px) 30vw, (min-width: 768px) 50vw, 100vw" className="p-5" /> : null}{item.videoUrl ? <span className="absolute bottom-4 right-4 grid size-11 place-items-center rounded-full bg-[#202328] text-white"><Play size={17} fill="currentColor" /></span> : null}</div><div className="p-6"><p className="text-xs font-semibold uppercase tracking-[.14em] text-[#5F9500]">{item.label}</p><h3 className="mt-3 text-2xl font-semibold leading-tight">{item.name}</h3>{item.subtitle ? <p className="mt-2 text-sm font-semibold text-neutral-500">{item.subtitle}</p> : null}<p className="mt-3 text-sm leading-7 text-neutral-600">{item.description}</p>{item.highlights.length ? <ul className="mt-4 grid gap-2">{item.highlights.map((highlight) => <li key={highlight} className="flex gap-2 text-sm text-neutral-700"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#5F9500]" />{highlight}</li>)}</ul> : null}<div className="relative z-10 mt-6 flex flex-wrap items-center gap-4"><CategoryProductQuoteButton detail={{ categorySlug: context.category.slug, productId: item.productId, productSlug: item.productSlug, productName: item.name }} label={content.quoteLabel} /><span className="inline-flex items-center gap-2 border-b-2 border-[#80C900] pb-1 text-sm font-semibold">{content.detailsLabel}<ArrowRight size={15} /></span></div></div><Link href={item.href || "#get-a-quote"} aria-label={`View ${item.name} details`} className="absolute inset-0 z-[1]" /></article>)}</div>{items.length === 0 ? <p className="mt-10 border border-dashed border-neutral-300 bg-white p-10 text-center text-neutral-600">No published products are available in this category yet.</p> : null}</div></CategorySection>;
}
