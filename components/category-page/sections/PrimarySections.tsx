import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Play } from "lucide-react";

import { CategoryProductQuoteButton, CategoryVideoDialog } from "@/components/category-page/CategoryInteractive";
import { CategorySection, SectionHeader, emptyMediaClass } from "@/components/category-page/SectionPrimitives";
import type { CategoryPageRenderContext } from "@/lib/category-page/context";
import type { PageNode } from "@/lib/page-builder/schema";
import type { CategoryHeroContent, CategoryOverviewContent, CategoryProductSeriesContent } from "@/lib/category-page/types";
import { normalizeProductHref, productPublicPath } from "@/lib/products/public-product-url";

export function CategoryHeroSection({ node, content, responsiveMedia = false }: { node: PageNode; content: CategoryHeroContent; responsiveMedia?: boolean }) {
  const isShearingShowcase = content.layout === "MACHINE_SHOWCASE"
    || (content.categoryLabel === "SHEET METAL CUTTING SOLUTIONS"
      && content.title === "Industrial Shearing Machines"
      && Boolean(content.secondaryDescription && content.tags.length && content.emphasis));
  const isFiberLaserShowcase = content.categoryLabel === "PRECISION FIBER LASER CUTTING SOLUTIONS";
  const heroImage = content.image || content.backgroundImage;
  const shearingHeroImage = [
    "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-transparent.webp",
    "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-transparent.webp",
  ].includes(content.image)
    ? "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-hero.webp"
    : heroImage;
  const mobileHero = responsiveMedia && /^\/api\/media\/[a-z0-9_-]+$/i.test(shearingHeroImage) ? `${shearingHeroImage}?variant=thumbnail` : null;
  if (isShearingShowcase) {
    return <CategorySection node={node} anchorId={content.anchorId} heroVariant="shearing-showcase" className={`categoryHeroShowcase${isFiberLaserShowcase ? " categoryHeroShowcaseFiberLaser" : ""}`}>
      <Image src="/_optimized/products/explorer/industrial-studio-background.webp" alt="" fill priority sizes="100vw" className="categoryHeroShowcaseBackground" />
      <div className="categoryHeroShowcaseShade" aria-hidden="true" />
      <div className="categoryHeroShowcaseInner">
        <div className="categoryHeroShowcaseCopy">
          <p data-page-text="categoryLabel" className="categoryHeroShowcaseEyebrow">{content.categoryLabel}</p>
          <h1 data-page-text="title" className="categoryHeroShowcaseTitle">
            <span>{content.title}</span>
            {content.highlight ? <span className="categoryHeroShowcaseHighlight">{content.highlight}</span> : null}
          </h1>
          <div className="categoryHeroShowcaseDescriptions">
            <p data-page-text="description">{content.description}</p>
            {content.secondaryDescription ? <p data-page-text="secondaryDescription">{content.secondaryDescription}</p> : null}
          </div>
          <div className="categoryHeroShowcaseActions">
            <Link href={content.primaryHref || "#get-a-quote"} className="categoryHeroShowcasePrimary">{content.primaryLabel}<ArrowRight size={18} /></Link>
            {content.secondaryHref && content.secondaryLabel ? <Link href={content.secondaryHref} className="categoryHeroShowcaseSecondary">{content.secondaryLabel}</Link> : null}
          </div>
          {content.tags.length ? <div className="categoryHeroShowcaseTags">{content.tags.map((tag) => <span key={tag}>{tag}</span>)}</div> : null}
          {content.emphasis ? <p className="categoryHeroShowcaseEmphasis">{content.emphasis}</p> : null}
        </div>
        <div data-category-hero-machine-stage className="categoryHeroShowcaseMachineStage">
          {mobileHero ? <picture>
            <source media="(max-width: 767px)" srcSet={mobileHero} />
            <Image src={shearingHeroImage} alt={content.imageAlt} fill fetchPriority="high" loading="eager" sizes="(min-width: 1024px) 60vw, 100vw" className="categoryHeroShowcaseMachine" />
          </picture> : shearingHeroImage ? <Image src={shearingHeroImage} alt={content.imageAlt} fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="categoryHeroShowcaseMachine" /> : null}
        </div>
      </div>
    </CategorySection>;
  }
  return <CategorySection node={node} anchorId={content.anchorId} className="relative isolate overflow-hidden bg-[#202328] text-white">
    {content.backgroundImage ? <Image src={content.backgroundImage} alt="" fill priority sizes="100vw" className="-z-30 object-cover" /> : null}
    <div className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,rgba(18,21,24,.98)_0%,rgba(18,21,24,.88)_45%,rgba(18,21,24,.3)_100%)]" />
    <div className="categoryPageShell grid min-h-[inherit] items-center gap-10 lg:grid-cols-[.86fr_1.14fr]">
      <div className="relative z-10 py-12 lg:py-20">
        <p data-page-text="categoryLabel" className="categoryPageEyebrow !text-[#80C900]">{content.categoryLabel}</p>
        <h1 data-page-text="title" className="mt-6 max-w-3xl text-4xl font-semibold leading-[1.02] tracking-[-.04em] sm:text-6xl xl:text-7xl">{content.title}{content.highlight ? <><br /><span className="text-[#80C900]">{content.highlight}</span></> : null}</h1>
        <p data-page-text="description" className="mt-7 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">{content.description}</p>
        {content.secondaryDescription ? <p data-page-text="secondaryDescription" className="mt-4 max-w-2xl text-base leading-8 text-white/65">{content.secondaryDescription}</p> : null}
        <div className="mt-9 flex flex-wrap gap-3"><Link href={content.primaryHref || "#get-a-quote"} className="inline-flex min-h-12 items-center gap-3 bg-[#80C900] px-6 text-sm font-semibold text-[#15191d] transition hover:bg-[#91df12]">{content.primaryLabel}<ArrowRight size={16} /></Link>{content.videoUrl ? <CategoryVideoDialog label={content.secondaryLabel || "Watch video"} videoUrl={content.videoUrl} /> : content.secondaryHref && content.secondaryLabel ? <Link href={content.secondaryHref} className="inline-flex min-h-12 items-center gap-3 border border-white/45 px-6 text-sm font-semibold text-white transition hover:border-[#80C900] hover:text-[#80C900]">{content.secondaryLabel}<ArrowRight size={16} /></Link> : null}</div>
        {content.tags.length ? <div className="mt-8 flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[.14em] text-white/65">{content.tags.map((tag) => <span key={tag} className="border border-white/20 px-3 py-2">{tag}</span>)}</div> : null}
        {content.emphasis ? <p className="mt-8 border-l-2 border-[#80C900] pl-4 text-sm font-semibold uppercase tracking-[.1em] text-white/85">{content.emphasis}</p> : null}
        {content.stats.length ? <dl className="mt-12 grid max-w-2xl grid-cols-2 gap-6 border-t border-white/20 pt-7 sm:grid-cols-4">{content.stats.map((stat) => <div key={stat.id}><dt className="text-xs uppercase tracking-[.14em] text-white/55">{stat.label}</dt><dd className="mt-2 text-2xl font-semibold">{stat.value}</dd></div>)}</dl> : null}
      </div>
      <div className={`categoryPageMedia relative min-h-[360px] self-stretch bg-transparent sm:min-h-[500px] ${emptyMediaClass(heroImage)}`}>{heroImage ? <Image src={heroImage} alt={content.imageAlt} fill priority sizes="(min-width: 1024px) 56vw, 100vw" className="!object-contain !object-bottom p-4 lg:p-8" /> : null}</div>
    </div>
  </CategorySection>;
}

export function CategoryOverviewSection({ node, content }: { node: PageNode; content: CategoryOverviewContent }) {
  if (content.layout === "SHEARING_DIAGRAM") {
    return <CategorySection node={node} anchorId={content.anchorId} overviewLayout="shearing-diagram" className="categoryOverviewShowcase">
      <div className="categoryOverviewShowcaseInner">
        <p data-page-text="eyebrow" className="categoryOverviewShowcaseEyebrow">{content.eyebrow}</p>
        <div className="categoryOverviewShowcaseGrid">
          <div className="categoryOverviewShowcaseCopy">
            <h2 data-page-text="title" className="categoryOverviewShowcaseTitle">{content.title}</h2>
            <div className="categoryOverviewShowcaseRule" aria-hidden="true" />
            <div className="categoryOverviewShowcaseBody">
              {content.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
          </div>
          <figure
            data-position={content.diagramPosition}
            className={`categoryOverviewShowcaseDiagram ${emptyMediaClass(content.image)}`}
            style={{ aspectRatio: content.diagramAspectRatio }}
          >
            {content.image ? <Image src={content.image} alt={content.imageAlt} fill sizes="(min-width: 1024px) 60vw, 100vw" className="categoryOverviewShowcaseDiagramImage" /> : null}
            {content.diagramAnnotations.map((annotation) => <span
              key={annotation.id}
              data-annotation-id={annotation.id}
              className={`categoryOverviewDiagramAnnotation categoryOverviewDiagramAnnotation${annotation.kind === "CAPTION" ? "Caption" : "Callout"}`}
              data-align={annotation.align}
              data-size={annotation.size}
              style={{ left: `${annotation.xPercent}%`, top: `${annotation.yPercent}%` }}
            >{annotation.text}</span>)}
          </figure>
        </div>
      </div>
    </CategorySection>;
  }
  if (content.paragraphs.length || content.applicationCards.length) {
    return <CategorySection node={node} anchorId={content.anchorId}><div className="categoryPageShell"><SectionHeader eyebrow={content.eyebrow} title={content.title} description={content.description} /><div className="mt-12 grid gap-10 lg:grid-cols-[.92fr_1.08fr] lg:items-stretch"><div className="flex flex-col"><div className="grid gap-5 text-base leading-8 text-neutral-600">{content.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>{content.applicationCards.length ? <div className="mt-9"><p className="text-xs font-semibold uppercase tracking-[.15em] text-[#5F9500]">{content.imageCaption || "Cutting Applications"}</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{content.applicationCards.map((item, index) => <article key={item.id} className="border border-neutral-200 bg-white p-4"><span className="text-xs font-semibold text-[#5F9500]">{String(index + 1).padStart(2, "0")}</span><h3 className="mt-2 text-base font-semibold">{item.title}</h3></article>)}</div></div> : null}</div><div className={`categoryPageMedia min-h-[420px] ${emptyMediaClass(content.image)}`}>{content.image ? <Image src={content.image} alt={content.imageAlt} fill sizes="(min-width: 1024px) 52vw, 100vw" className="!object-cover" /> : null}{content.principleImage ? <div className="absolute bottom-5 left-5 w-[38%] border border-white/50 bg-white p-2 shadow-lg"><div className="relative aspect-[4/3]"><Image src={content.principleImage} alt={content.principleImageAlt} fill sizes="240px" className="!object-cover" /></div></div> : null}</div></div></div></CategorySection>;
  }
  return <CategorySection node={node} anchorId={content.anchorId}><div className="categoryPageShell"><SectionHeader eyebrow={content.eyebrow} title={content.title} description={content.description} /><div className="mt-12 grid gap-10 lg:grid-cols-[.92fr_1.08fr] lg:items-start"><div className={`categoryPageMedia aspect-[4/3] ${emptyMediaClass(content.image)}`}>{content.image ? <Image src={content.image} alt={content.imageAlt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="p-5" /> : null}</div><div className="grid gap-8"><div><h3 className="text-xl font-semibold">Definition</h3><p className="mt-3 text-base leading-8 text-neutral-600">{content.definition}</p></div><div><h3 className="text-xl font-semibold">Working Principle</h3><p className="mt-3 text-base leading-8 text-neutral-600">{content.workingPrinciple}</p></div>{content.applications.length ? <div><h3 className="text-xl font-semibold">Typical Applications</h3><ul className="mt-4 grid gap-3 sm:grid-cols-2">{content.applications.map((item) => <li key={item} className="flex gap-3 text-sm leading-6 text-neutral-700"><CheckCircle2 size={17} className="mt-1 shrink-0 text-[#5F9500]" />{item}</li>)}</ul></div> : null}{content.facts.length ? <dl className="grid grid-cols-2 gap-px overflow-hidden border border-neutral-200 bg-neutral-200">{content.facts.map((fact) => <div key={fact.id} className="bg-white p-4"><dt className="text-xs uppercase tracking-[.12em] text-neutral-500">{fact.label}</dt><dd className="mt-2 font-semibold">{fact.value}</dd></div>)}</dl> : null}</div></div></div></CategorySection>;
}

export function CategoryProductSeriesSection({ node, content, context }: { node: PageNode; content: CategoryProductSeriesContent; context: CategoryPageRenderContext }) {
  const items = (content.sourceMode === "AUTO" ? context.products.map((product, index) => ({
    id: product.id, productId: product.id, productSlug: product.slug, name: product.name,
    enabled: true, order: index + 1,
    model: "",
    subtitle: context.category.name, description: product.summary, image: product.image,
    imageAlt: `${product.name} by ZYRON`, imageTitle: product.name, href: productPublicPath(product.slug),
    label: context.category.capability, highlights: [] as string[], videoUrl: "",
    quoteLabel: "", detailsLabel: "", updatedAt: "",
  })) : content.manualItems.map((item) => ({
    ...item,
    href: normalizeProductHref(item.href),
    productSlug: normalizeProductHref(item.href).startsWith("/products/") ? normalizeProductHref(item.href).slice("/products/".length).split(/[?#]/)[0] : "",
  }))).filter((item) => item.enabled).sort((left, right) => left.order - right.order);
  if (content.layout === "LASER_EDITORIAL") {
    return <CategorySection node={node} anchorId={content.anchorId} productLayout="laser-editorial" className="categoryLaserRange">
      <div className="categoryLaserRangeShell" data-spacing={content.itemSpacing} data-image-placement={content.imagePlacement}>
        <header className="categoryLaserRangeHeader">
          <p data-page-text="eyebrow" className="categoryLaserRangeEyebrow">{content.eyebrow}</p>
          <h2 data-page-text="title" className="categoryLaserRangeTitle">{content.title}</h2>
          {content.description ? <p data-page-text="description" className="categoryLaserRangeDescription">{content.description}</p> : null}
        </header>
        <div className="categoryLaserRangeList">
          {items.map((item, index) => <article key={item.id} data-category-product-card className="categoryLaserRangeCard">
            <figure className={`categoryLaserRangeMedia ${emptyMediaClass(item.image)}`}>
              {item.image ? <Image src={item.image} alt={item.imageAlt} title={item.imageTitle || undefined} fill sizes="(min-width: 1024px) 48vw, 100vw" className="categoryLaserRangeMachine" /> : null}
            </figure>
            <div className="categoryLaserRangeCopy">
              <p className="categoryLaserRangeNumber">{String(index + 1).padStart(2, "0")}</p>
              <h3>{item.name}</h3>
              {item.subtitle ? <p className="categoryLaserRangeSubtitle">{item.subtitle}</p> : null}
              <p className="categoryLaserRangeText">{item.description}</p>
              {item.highlights.length ? <ul>{item.highlights.map((highlight) => <li key={highlight}><CheckCircle2 size={18} aria-hidden="true" />{highlight}</li>)}</ul> : null}
              <div className="categoryLaserRangeActions">
                <CategoryProductQuoteButton detail={{ categorySlug: context.category.slug, productId: item.productId, productSlug: item.productSlug, productName: item.name }} label={item.quoteLabel || content.quoteLabel} />
                <Link href={item.href || "#get-a-quote"} className="categoryLaserRangeDetails">{item.detailsLabel || content.detailsLabel}<ArrowRight size={17} aria-hidden="true" /></Link>
              </div>
            </div>
          </article>)}
        </div>
        {items.length === 0 ? <p className="categoryLaserRangeEmpty">No published products are available in this category yet.</p> : null}
      </div>
    </CategorySection>;
  }
  if (content.layout === "STACKED_GLASS") {
    return <CategorySection node={node} anchorId={content.anchorId} productLayout="stacked-glass" className="categoryProductRangeGlass">
      <div className="categoryProductRangeGlassShell">
        <header className="categoryProductRangeGlassHeader">
          <p data-page-text="eyebrow" className="categoryProductRangeGlassEyebrow">{content.eyebrow}</p>
          <h2 data-page-text="title" className="categoryProductRangeGlassTitle">
            <span>{content.title}</span>{content.highlight ? <><br />{" "}<span className="categoryProductRangeGlassTitleAccent">{content.highlight}</span></> : null}
          </h2>
          {content.description ? <p data-page-text="description" className="categoryProductRangeGlassDescription">{content.description}</p> : null}
        </header>
        <div className="categoryProductRangeGlassBody">
          <div className="categoryProductRangeGlassList">
            {items.map((item, index) => {
              const machineAnchor = `${content.anchorId}-machine-${index + 1}`;
              return <article id={machineAnchor} key={item.id} data-category-product-card className="categoryProductRangeGlassCard group">
                {item.model ? <span data-category-machine-model className="categoryProductRangeGlassModel">{item.model}</span> : null}
                <div className={`categoryProductRangeGlassMedia ${emptyMediaClass(item.image)}`}>
                  <span data-category-machine-glow className="categoryProductRangeGlassGlow" aria-hidden="true" />
                  {item.image ? <Image src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1024px) 46vw, 100vw" className="categoryProductRangeGlassMachine" /> : null}
                </div>
                <div className="categoryProductRangeGlassCopy">
                  <div className="categoryProductRangeGlassNumber"><span>{String(index + 1).padStart(2, "0")}</span><span aria-hidden="true">/</span><span>{String(items.length).padStart(2, "0")}</span></div>
                  <h3>{item.name}</h3>
                  {item.subtitle || item.label ? <p className="categoryProductRangeGlassPositioning">{item.subtitle || item.label}</p> : null}
                  <p className="categoryProductRangeGlassText">{item.description}</p>
                  {item.highlights.length ? <ul>{item.highlights.map((highlight) => <li key={highlight}><CheckCircle2 size={18} aria-hidden="true" />{highlight}</li>)}</ul> : null}
                  <div className="categoryProductRangeGlassActions">
                    <CategoryProductQuoteButton detail={{ categorySlug: context.category.slug, productId: item.productId, productSlug: item.productSlug, productName: item.name }} label={content.quoteLabel} />
                    <span className="categoryProductRangeGlassDetails">{item.detailsLabel || content.detailsLabel}<ArrowRight size={17} aria-hidden="true" /></span>
                  </div>
                </div>
                <Link href={item.href || "#get-a-quote"} aria-label={`View ${item.name} details`} className="categoryProductRangeGlassCardLink" />
              </article>;
            })}
          </div>
          {items.length > 1 ? <nav className="categoryProductRangeGlassRail" aria-label="Product range machines">
            {items.map((item, index) => <a key={item.id} href={`#${content.anchorId}-machine-${index + 1}`} aria-label={`Go to ${item.name}`}><span>{String(index + 1).padStart(2, "0")}</span></a>)}
          </nav> : null}
        </div>
        {items.length === 0 ? <p className="categoryProductRangeGlassEmpty">No published products are available in this category yet.</p> : null}
      </div>
    </CategorySection>;
  }
  if (content.layout === "SHOWCASE") {
    return <CategorySection node={node} anchorId={content.anchorId}><div className="categoryPageShell"><SectionHeader eyebrow={content.eyebrow} title={content.title} description={content.description} light /><div className="categoryProductShowcase mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:thin]">{items.map((item, index) => <article key={item.id} data-category-product-card className="categoryProductShowcaseCard group relative grid min-w-[88%] snap-start overflow-hidden border border-white/15 bg-[#30363E] md:min-w-[72%] lg:grid-cols-[.9fr_1.1fr] xl:min-w-[62%]"><div className="flex flex-col justify-between p-6 sm:p-8"><div><p className="text-sm font-semibold tabular-nums text-[#80C900]">{String(index + 1).padStart(2, "0")}</p><p className="mt-8 text-xs font-semibold uppercase tracking-[.16em] text-[#80C900]">{item.label}</p><h3 className="mt-3 text-3xl font-semibold leading-tight text-white">{item.name}</h3><p className="mt-5 text-sm leading-7 text-white/65">{item.description}</p>{item.highlights.length ? <ul className="mt-6 grid gap-2">{item.highlights.map((highlight) => <li key={highlight} className="flex gap-2 text-sm text-white/75"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#80C900]" />{highlight}</li>)}</ul> : null}</div><div className="relative z-10 mt-7 flex flex-wrap items-center gap-4"><Link href={`/contact?product=${encodeURIComponent(item.productSlug || item.name)}`} className="inline-flex min-h-11 items-center justify-center bg-[#80C900] px-4 text-sm font-semibold text-[#15191d]">{content.quoteLabel}</Link><span className="inline-flex items-center gap-2 border-b-2 border-[#80C900] pb-1 text-sm font-semibold text-white">{content.detailsLabel}<ArrowRight size={15} /></span></div></div><div className={`categoryPageMedia min-h-[340px] bg-[#e5e8ea] ${emptyMediaClass(item.image)}`}>{item.image ? <Image src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1024px) 38vw, 88vw" className="p-6 sm:p-10" /> : null}</div><Link href={item.href || "#selection-guide"} aria-label={`View ${item.name} details`} className="absolute inset-0 z-[1]" /></article>)}</div>{items.length === 0 ? <p className="mt-10 border border-dashed border-white/25 p-10 text-center text-white/65">No published products are available in this category yet.</p> : null}</div></CategorySection>;
  }
  return <CategorySection node={node} anchorId={content.anchorId}><div className="categoryPageShell"><SectionHeader eyebrow={content.eyebrow} title={content.title} description={content.description} /><div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{items.map((item) => <article key={item.id} data-category-product-card className="categoryPageCard categoryPageCardLink group relative overflow-hidden"><div className={`categoryPageMedia aspect-[4/3] ${emptyMediaClass(item.image)}`}>{item.image ? <Image src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1280px) 30vw, (min-width: 768px) 50vw, 100vw" className="p-5" /> : null}{item.videoUrl ? <span className="absolute bottom-4 right-4 grid size-11 place-items-center rounded-full bg-[#202328] text-white"><Play size={17} fill="currentColor" /></span> : null}</div><div className="p-6"><p className="text-xs font-semibold uppercase tracking-[.14em] text-[#5F9500]">{item.label}</p><h3 className="mt-3 text-2xl font-semibold leading-tight">{item.name}</h3>{item.subtitle ? <p className="mt-2 text-sm font-semibold text-neutral-500">{item.subtitle}</p> : null}<p className="mt-3 text-sm leading-7 text-neutral-600">{item.description}</p>{item.highlights.length ? <ul className="mt-4 grid gap-2">{item.highlights.map((highlight) => <li key={highlight} className="flex gap-2 text-sm text-neutral-700"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#5F9500]" />{highlight}</li>)}</ul> : null}<div className="relative z-10 mt-6 flex flex-wrap items-center gap-4"><CategoryProductQuoteButton detail={{ categorySlug: context.category.slug, productId: item.productId, productSlug: item.productSlug, productName: item.name }} label={content.quoteLabel} /><span className="inline-flex items-center gap-2 border-b-2 border-[#80C900] pb-1 text-sm font-semibold">{content.detailsLabel}<ArrowRight size={15} /></span></div></div><Link href={item.href || "#get-a-quote"} aria-label={`View ${item.name} details`} className="absolute inset-0 z-[1]" /></article>)}</div>{items.length === 0 ? <p className="mt-10 border border-dashed border-neutral-300 bg-white p-10 text-center text-neutral-600">No published products are available in this category yet.</p> : null}</div></CategorySection>;
}
