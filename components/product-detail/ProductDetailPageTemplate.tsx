import { ZYST_SLUG } from "@/lib/product-detail/zyst-schema";
import { ZYT_SLUG } from "@/lib/product-detail/zyt-schema";
import { ZysPage } from "@/components/product-detail/zys/ZysPage";
import { TrPage } from "@/components/product-detail/tr/TrPage";
import { W11bPage } from "@/components/product-detail/w11b/W11bPage";
import { AutoRollPage } from "@/components/product-detail/auto-roll/AutoRollPage";
import { W12Page } from "@/components/product-detail/w12/W12Page";
import { PressPage } from "@/components/product-detail/press/PressPage";
import { PRESS_DEFAULT, PRESS_SLUG } from "@/lib/product-detail/press";
import { JH21Page } from "@/components/product-detail/jh21/JH21Page";
import { JH21_DEFAULT, JH21_SLUG } from "@/lib/product-detail/jh21";
import { JH25Page } from "@/components/product-detail/jh25/JH25Page";
import { JH25_DEFAULT, JH25_SLUG } from "@/lib/product-detail/jh25";
import { W12_DEFAULT, W12_SLUG } from "@/lib/product-detail/w12";
import { AUTO_ROLL_DEFAULT, AUTO_ROLL_SLUG } from "@/lib/product-detail/auto-roll";
import { W11B_DEFAULT, W11B_SLUG } from "@/lib/product-detail/w11b";
import { TR_DEFAULT, TR_SLUG } from "@/lib/product-detail/tr";
import { DEFAULT_NAVIGATION } from "@/lib/navigation/default-navigation";
import { ZYS_SLUG } from "@/lib/product-detail/zys-schema";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Crosshair, Layers3 } from "lucide-react";

import { ProductDetailInquiry } from "@/components/product-detail/ProductDetailInquiry";
import { HydraulicGuillotineProductDetailPage } from "@/components/product-detail/HydraulicGuillotineProductDetailPage";
import { Qc11kPage } from "@/components/product-detail/qc11k/Qc11kPage";
import { isPremiumShear } from "@/lib/product-detail/premium-shear-content";
import { ProductDetailStickyNav } from "@/components/product-detail/ProductDetailStickyNav";
import { isBendingGuillotineTarget } from "@/lib/product-detail/bending-guillotine-content";
import { PRODUCT_DETAIL_HERO_BACKGROUND, type ProductDetailPageContent } from "@/lib/product-detail/schema";
import { productPublicUrl } from "@/lib/products/public-product-url";

function json(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function isCmsMedia(src: string) {
  return src.startsWith("/api/media/");
}

function Heading({ eyebrow, title, description, light = false }: { eyebrow: string; title: string; description: string; light?: boolean }) {
  return <div className="max-w-3xl"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#5F9500]">{eyebrow}</p><h2 className={`mt-4 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl ${light ? "text-white" : "text-[#22262B]"}`}>{title}</h2>{description ? <p className={`mt-5 text-base leading-8 ${light ? "text-white/70" : "text-neutral-600"}`}>{description}</p> : null}</div>;
}

const sectionClass = "scroll-mt-36 px-5 py-20 sm:px-8 lg:py-28";
const heroBenefitIcons = [Layers3, Crosshair, BadgeCheck] as const;
const removedHydraulicGuillotineOverviewLabels = new Set([
  "Working range",
  "Material",
  "Drive",
  "Configuration",
]);

export function ProductDetailPageTemplate({ content }: { content: ProductDetailPageContent }) {
  if (content.slug === JH25_SLUG) return <JH25Page content={content.jh25 ?? JH25_DEFAULT} productId={content.productId} preview />;
  if (content.slug === JH21_SLUG) return <JH21Page content={content.jh21 ?? JH21_DEFAULT} productId={content.productId} preview />;
  if (content.slug === PRESS_SLUG) return <PressPage content={content.press ?? PRESS_DEFAULT} productId={content.productId} preview />;
  if (content.slug === W12_SLUG) return <W12Page content={content.w12 ?? W12_DEFAULT}
    productId={content.productId} email={DEFAULT_NAVIGATION.footer?.email ?? ""} preview />;
  if (content.slug === AUTO_ROLL_SLUG) return <AutoRollPage content={content.autoRoll ?? AUTO_ROLL_DEFAULT} email={DEFAULT_NAVIGATION.footer?.email ?? ""} preview />;
  if (content.slug === W11B_SLUG) return <W11bPage content={content.w11b ?? W11B_DEFAULT} email={DEFAULT_NAVIGATION.footer?.email ?? ""} preview />;
  if (content.slug === TR_SLUG) return <TrPage content={content.tr ?? TR_DEFAULT} email={DEFAULT_NAVIGATION.footer?.email ?? ""} preview />;
  const laser = content.slug === ZYT_SLUG ? content.zyt : content.slug === ZYST_SLUG ? content.zyst : content.slug === ZYS_SLUG ? content.zys : undefined;
  if (laser) {
    return <ZysPage content={laser} productId={content.productId} productName={content.hero.title} preview />;
  }
  if (content.premiumShear && isPremiumShear(content.slug)) {
    return <Qc11kPage content={content} productName={content.hero.title} email="" />;
  }
  if (content.slug === "hydraulic-guillotine-shear") {
    return <HydraulicGuillotineProductDetailPage content={content} />;
  }
  if (content.slug === "hydraulic-swing-beam-shear") {
    return <HydraulicGuillotineProductDetailPage content={content} />;
  }
  if (content.slug === "energy-saving-electric-shearing-machine") {
    return <HydraulicGuillotineProductDetailPage content={content} />;
  }
  if (content.slug === "compact-electric-shearing-machine") {
    return <HydraulicGuillotineProductDetailPage content={content} />;
  }
  if (content.slug === "foot-shear") {
    return <HydraulicGuillotineProductDetailPage content={content} />;
  }
  if (isBendingGuillotineTarget(content.slug)) {
    return <HydraulicGuillotineProductDetailPage content={content} />;
  }
  const sections = content.sections;
  const overviewHighlights = content.slug === "hydraulic-guillotine-shear"
    ? sections.overview.highlights.filter((item) => !removedHydraulicGuillotineOverviewLabels.has(item.label))
    : sections.overview.highlights;
  const heroTagline = content.hero.tagline || content.hero.highlights[0];
  const productUrl = productPublicUrl(content.slug);
  const productSchema = { "@context": "https://schema.org", "@type": "Product", name: content.hero.title, description: content.seo.description, image: `https://www.zyroncnc.com${content.hero.image}`, url: productUrl, brand: { "@type": "Brand", name: "ZYRON" } };
  const breadcrumbSchema = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.zyroncnc.com/" },
    { "@type": "ListItem", position: 2, name: "Products", item: "https://www.zyroncnc.com/products" },
    { "@type": "ListItem", position: 3, name: content.hero.title, item: productUrl },
  ] };

  return (
    <div data-product-detail-page={content.slug} className="bg-white text-[#22262B]">
      <script data-product-schema type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(productSchema) }} />
      <script data-breadcrumb-schema type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(breadcrumbSchema) }} />

      <header className="relative isolate overflow-hidden bg-white px-5 py-14 text-[#22262B] sm:px-8 sm:py-16 lg:min-h-[700px] lg:py-20">
        <Image data-product-hero-background src={PRODUCT_DETAIL_HERO_BACKGROUND} alt="" fill priority sizes="100vw" className="-z-10 object-cover object-center" />
        <div className="mx-auto grid max-w-[1440px] gap-10 lg:min-h-[540px] lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:gap-6">
          <div className="max-w-[780px]">
            <div className="flex items-center gap-4">
              <span aria-hidden="true" className="h-1 w-16 bg-[#80C900]" />
              <p className="text-sm font-semibold uppercase tracking-[0.11em] text-[#384049] sm:text-base">{content.hero.eyebrow}</p>
            </div>
            <h1 className="mt-7 max-w-[760px] text-5xl font-bold leading-[0.98] tracking-[-0.045em] text-[#22262B] sm:text-6xl xl:text-[4.75rem]">{content.hero.title}</h1>
            {heroTagline ? <p data-product-hero-tagline className="mt-6 text-2xl font-semibold leading-tight tracking-[-0.025em] text-[#67A900] sm:text-3xl">{heroTagline}</p> : null}
            <div className="mt-6 max-w-[720px] space-y-3 text-base leading-7 text-[#333A42] sm:text-lg sm:leading-8">{content.hero.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
            <ul data-product-hero-benefits className="mt-8 grid max-w-[760px] gap-y-5 border-y border-neutral-300 py-5 sm:grid-cols-3 sm:gap-y-0">
              {content.hero.highlights.map((highlight, index) => {
                const Icon = heroBenefitIcons[index] ?? BadgeCheck;
                return <li key={`${highlight}-${index}`} className="flex min-w-0 items-center gap-3 sm:border-l sm:border-neutral-300 sm:px-5 sm:first:border-l-0 sm:first:pl-0 sm:last:pr-0">
                  <Icon aria-hidden="true" className="size-9 shrink-0 text-[#6FB500]" strokeWidth={1.8} />
                  <span className="text-sm font-bold uppercase leading-[1.15] text-[#30363D]">{highlight}</span>
                </li>;
              })}
            </ul>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href={content.hero.primaryCta.href} className="inline-flex min-h-14 items-center justify-center gap-4 rounded-lg bg-[#80C900] px-7 text-sm font-bold uppercase tracking-[0.025em] text-white transition hover:bg-[#6FB500] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#80C900] focus-visible:ring-offset-2">{content.hero.primaryCta.label}<ArrowRight aria-hidden="true" className="size-5" /></Link>
              <Link href={content.hero.secondaryCta.href} className="inline-flex min-h-14 items-center justify-center gap-4 rounded-lg border-2 border-[#4E565E] bg-white/70 px-7 text-sm font-bold uppercase tracking-[0.025em] text-[#30363D] transition hover:border-[#80C900] hover:text-[#5F9500] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#80C900] focus-visible:ring-offset-2">{content.hero.secondaryCta.label}<ArrowRight aria-hidden="true" className="size-5" /></Link>
            </div>
          </div>
          <figure className="relative mx-auto aspect-[1.25/1] w-full max-w-[720px] overflow-visible lg:self-center">
            <Image unoptimized={isCmsMedia(content.hero.image)} src={content.hero.image} alt={content.hero.imageAlt} fill priority sizes="(min-width: 1024px) 48vw, 100vw" className="object-contain drop-shadow-[0_28px_34px_rgba(28,36,42,0.18)]" style={{ objectPosition: content.hero.imagePosition, transform: `scale(${content.hero.imageScale})` }} />
            {content.hero.imageCaption ? <figcaption className="absolute bottom-0 left-0 bg-white/90 px-3 py-2 text-xs text-neutral-600">{content.hero.imageCaption}</figcaption> : null}
          </figure>
        </div>
      </header>

      <ProductDetailStickyNav />

      <main>
        <section id="overview" className={`${sectionClass} bg-white`}>
          <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-2 lg:items-center">
            <div><Heading {...sections.overview} /><div className="mt-7 space-y-4 leading-8 text-neutral-600">{sections.overview.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>{overviewHighlights.length ? <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-5">{overviewHighlights.map((item) => <div key={item.label} className="border-t border-neutral-300 pt-4"><dt className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">{item.label}</dt><dd className="mt-2 font-semibold text-[#22262B]">{item.value}</dd></div>)}</dl> : null}</div>
            <figure className="self-center"><div className="relative aspect-[4/3] bg-white"><Image unoptimized={isCmsMedia(sections.overview.image.src)} src={sections.overview.image.src} alt={sections.overview.image.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain p-5" /></div>{sections.overview.image.caption ? <figcaption className="mt-3 text-sm text-neutral-500">{sections.overview.image.caption}</figcaption> : null}</figure>
          </div>
        </section>

        <section id="core-advantages" className={`${sectionClass} bg-white`}>
          <div className="mx-auto max-w-[1440px]"><Heading {...sections["core-advantages"]} /><div className="mt-12 grid gap-px bg-neutral-200 md:grid-cols-2 xl:grid-cols-4">{sections["core-advantages"].items.map((item, index) => <article key={item.id} className="overflow-hidden bg-white">{item.image ? <div className="relative aspect-[4/3] bg-white"><Image unoptimized={isCmsMedia(item.image)} src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw" className="object-contain p-4" /></div> : null}<div className="p-7"><span className="text-sm font-semibold text-[#5F9500]">{String(index + 1).padStart(2, "0")}</span><h3 className="mt-5 text-2xl font-semibold text-[#22262B]">{item.title}</h3><p className="mt-3 text-sm leading-7 text-neutral-600">{item.description}</p></div></article>)}</div></div>
        </section>

        <section id="product-details" className={`${sectionClass} bg-white`}>
          <div className="mx-auto max-w-[1440px]"><Heading {...sections["product-details"]} /><div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{sections["product-details"].items.map((item) => <article key={item.id} className="overflow-hidden border border-neutral-200 bg-white"><figure><div className="relative aspect-[4/3] bg-white"><Image unoptimized={isCmsMedia(item.image)} src={item.image} alt={item.alt} fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-contain p-4" /></div>{item.caption ? <figcaption className="px-6 pt-4 text-xs text-neutral-500">{item.caption}</figcaption> : null}</figure><div className="p-6"><h3 className="text-xl font-semibold">{item.componentName}</h3><p className="mt-3 text-sm leading-7 text-neutral-600">{item.technicalDescription}</p></div></article>)}</div></div>
        </section>

        <section id="material-versatility" className={`${sectionClass} bg-white`}>
          <div className="mx-auto max-w-[1440px]"><Heading {...sections["material-versatility"]} /><div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{sections["material-versatility"].items.map((item) => <article key={item.id} className="border border-neutral-200 border-t-2 border-t-[#80C900] bg-white p-6"><div className="flex items-start justify-between gap-4"><h3 className="text-xl font-semibold">{item.material}</h3>{item.verified ? <span className="text-xs font-semibold uppercase tracking-[.12em] text-[#5F9500]">Verified</span> : null}</div><p className="mt-4 leading-7 text-neutral-700">{item.capability}</p><p className="mt-3 text-sm leading-6 text-neutral-500">{item.limitations}</p></article>)}</div><p className="mt-7 border-l-2 border-[#80C900] pl-4 text-sm leading-7 text-neutral-600">{sections["material-versatility"].note}</p></div>
        </section>

        <section id="technical-specifications" className={`${sectionClass} bg-white`}>
          <div className="mx-auto max-w-[1440px]"><Heading {...sections["technical-specifications"]} />{sections["technical-specifications"].columns.length ? <div className="mt-10 overflow-x-auto border border-neutral-300 bg-white"><table aria-label={sections["technical-specifications"].title} className="min-w-full border-collapse text-left"><thead><tr>{sections["technical-specifications"].columns.map((column) => <th key={column.key} scope="col" className="border-b border-r border-neutral-300 bg-[#595E66] px-5 py-4 text-sm font-semibold text-white last:border-r-0">{column.label}{column.unit ? ` (${column.unit})` : ""}</th>)}</tr></thead><tbody>{sections["technical-specifications"].rows.map((row) => <tr key={row.id} className="odd:bg-white even:bg-neutral-50">{sections["technical-specifications"].columns.map((column, columnIndex) => columnIndex === 0 ? <th key={column.key} scope="row" className="border-r border-t border-neutral-300 px-5 py-4 text-sm font-semibold">{row.cells[column.key]}</th> : <td key={column.key} className="border-r border-t border-neutral-300 px-5 py-4 text-sm last:border-r-0">{row.cells[column.key]}</td>)}</tr>)}</tbody></table></div> : <p className="mt-10 border border-dashed border-neutral-300 bg-white p-8 text-neutral-600">Technical data is pending administrator verification.</p>}{sections["technical-specifications"].note ? <p className="mt-5 text-sm leading-7 text-neutral-500">{sections["technical-specifications"].note}</p> : null}</div>
        </section>

        <section id="optional-configurations" className={`${sectionClass} bg-white`}>
          <div className="mx-auto max-w-[1440px]"><Heading {...sections["optional-configurations"]} /><div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{sections["optional-configurations"].items.map((item) => <article key={item.id} className="overflow-hidden border border-neutral-200 bg-white">{item.image ? <div className="relative aspect-[4/3] bg-white"><Image unoptimized={isCmsMedia(item.image)} src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-contain p-4" /></div> : null}<div className="p-6"><div className="flex items-start justify-between gap-4"><h3 className="text-xl font-semibold">{item.title}</h3><span className="bg-[#F0F6E8] px-2 py-1 text-xs font-semibold uppercase text-[#5F9500]">{item.availability}</span></div><p className="mt-3 text-sm leading-7 text-neutral-600">{item.description}</p>{item.compatibleModels.length ? <p className="mt-4 text-xs text-neutral-500">Compatible: {item.compatibleModels.join(", ")}</p> : null}</div></article>)}</div></div>
        </section>

        <section id="industry-applications" className={`${sectionClass} bg-white`}>
          <div className="mx-auto max-w-[1440px]"><Heading {...sections["industry-applications"]} /><div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{sections["industry-applications"].items.map((item, index) => <Link key={item.id} href={item.href} className="group overflow-hidden bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80C900]">{item.image ? <div className="relative aspect-[4/3] bg-neutral-100"><Image unoptimized={isCmsMedia(item.image)} src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover transition duration-300 group-hover:scale-[1.02]" /></div> : null}<article className="p-7"><span className="text-xs font-semibold text-[#5F9500]">{String(index + 1).padStart(2, "0")}</span><h3 className="mt-4 text-xl font-semibold">{item.title}</h3><p className="mt-3 text-sm leading-7 text-neutral-600">{item.description}</p><p className="mt-5 border-t pt-4 text-xs font-semibold uppercase tracking-[.1em] text-neutral-500">{item.productOrPart}</p></article></Link>)}</div></div>
        </section>

        <section id="request-a-quote" className={`${sectionClass} bg-white`}>
          <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-start"><div><Heading {...sections["request-a-quote"]} /><div className="mt-10 divide-y divide-neutral-200 border-y border-neutral-200">{sections["request-a-quote"].services.map((service) => <article key={service.id} className="grid grid-cols-[auto_1fr] gap-5 py-5"><span className="text-2xl font-semibold text-[#5F9500]">{service.number}</span><div><h3 className="font-semibold text-[#22262B]">{service.title}</h3><p className="mt-2 text-sm leading-6 text-neutral-600">{service.description}</p></div></article>)}</div></div><ProductDetailInquiry content={sections["request-a-quote"]} productName={content.hero.title} productId={content.productId} slug={content.slug} /></div>
        </section>
      </main>
    </div>
  );
}

