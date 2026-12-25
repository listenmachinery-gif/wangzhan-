import { foldingSeriesCodes, isApprovedFoldingWorkpiece, isFoldingMachine } from "@/lib/product-detail/folding";
import { FoldingFeatureIcon, PressBrakeFeatureIcon, PressBrakeQuoteIcon, ProductFeatureIcon } from "@/components/product-detail/ProductFeatureIcon";
import { pressBrakeIconFor, pressBrakeIcons } from "@/lib/product-detail/press-brake-icons";
import { isHydraulicPressBrake } from "@/lib/product-detail/hydraulic-press-brake-copy";
import Image from "next/image";
import Link from "next/link";
import {
  AlignVerticalSpaceAround,
  ArrowRight,
  BadgeCheck,
  BadgeDollarSign,
  BatteryCharging,
  Boxes,
  CheckCircle2,
  ChevronDown,
  Cog,
  Construction,
  Crosshair,
  Droplets,
  Footprints,
  Gauge,
  GripHorizontal,
  Layers3,
  Minimize2,
  MoveVertical,
  MonitorCog,
  PanelsTopLeft,
  RotateCcw,
  RotateCw,
  Ruler,
  ScanLine,
  ScissorsLineDashed,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Unplug,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { ProductDetailInquiry } from "@/components/product-detail/ProductDetailInquiry";
import { ProductDetailStructuredData } from "@/components/product-detail/ProductDetailStructuredData";
import { ProductDetailStickyNav } from "@/components/product-detail/ProductDetailStickyNav";
import { bendingGuillotineHeroTitleLines, isBendingGuillotineTarget } from "@/lib/product-detail/bending-guillotine-content";
import { HYDRAULIC_GUILLOTINE_OBSOLETE_OVERVIEW_DESCRIPTION, HYDRAULIC_GUILLOTINE_SECTION_DESCRIPTIONS } from "@/lib/product-detail/hydraulic-guillotine-content";
import type { ProductDetailAnchor, ProductDetailPageContent } from "@/lib/product-detail/schema";
import { resolveShearingImageAlt, resolveShearingInquiryDescription, shearingInquiryProductName } from "@/lib/product-detail/shearing-public-content";
import { shearingFaqForProduct, shearingRelatedProductsForProduct, type ShearingProductFaqSection, type ShearingRelatedSection } from "@/lib/product-detail/shearing-seo-sections";
import { productPublicUrl, SMALL_ELECTRIC_PRODUCT_DATA_SLUG } from "@/lib/products/public-product-url";

function json(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function isCmsMedia(src: string) {
  return src.startsWith("/api/media/");
}

const sectionClass = "relative isolate scroll-mt-36 overflow-hidden px-5 py-20 sm:px-8 lg:py-28";
const sectionEyebrowClass = "flex items-center gap-3 text-xs font-bold uppercase tracking-[0.05em] text-[#3B424B] md:gap-[18px] md:text-[15px] md:tracking-[-0.01em]";
const sectionTitleClass = "mt-6 text-[clamp(38px,11vw,50px)] font-bold leading-[1.02] tracking-[-0.045em] text-[#3E444D] sm:text-[clamp(42px,4.25vw,50px)] xl:text-[clamp(45px,3.15vw,54px)]";
const sectionDescriptionClass = "mt-6 max-w-4xl text-base leading-[1.55] text-[#3E444D] md:text-[17px] xl:text-lg";
const advantageIcons = [Construction, Crosshair, SlidersHorizontal, Ruler, Layers3, Droplets] as const;
const overviewIcons = [PanelsTopLeft, MoveVertical, MonitorCog] as const;
const heroIcons = [Layers3, Crosshair, ShieldCheck] as const;
const shearingFeatureIcons: Readonly<Record<string, LucideIcon>> = {
  "Rigid Construction": Construction,
  "Precision Cutting": Crosshair,
  "Reliable Hydraulic System": Droplets,
  "Swing-Beam Cutting": RotateCw,
  "Adjustable Blade Clearance": AlignVerticalSpaceAround,
  "Reliable Hydraulic Drive": Droplets,
  "Energy-Efficient Electric Drive": BatteryCharging,
  "Reliable Thin-Sheet Cutting": ScissorsLineDashed,
  "Repeatable Backgauge Positioning": Ruler,
  "Compact Workshop Layout": Minimize2,
  "Motorized Sheet Cutting": Cog,
  "Adjustable Backgauge": Ruler,
  "Foot-Pedal Operation": Footprints,
  "No Electricity Required": Unplug,
  "Manual Backgauge Positioning": Ruler,
  "Controlled Blade Motion": MoveVertical,
  "Vertical Blade Guidance": MoveVertical,
  "Adjustable Cutting Parameters": SlidersHorizontal,
  "Flexible Control Options": MonitorCog,
  "NC / CNC Ready": MonitorCog,
  "Durable Shear Blades": ScissorsLineDashed,
  "Precise Backgauge Positioning": Ruler,
  "NC Backgauge Positioning": Ruler,
  "Motor & Reduction Drive": Cog,
  "Stable Sheet Clamping": GripHorizontal,
  "Rigid Welded Frame": Construction,
  "Secure Sheet Clamping": GripHorizontal,
  "Manual Foot-Pedal Drive": Footprints,
  "Spring-Assisted Return": RotateCcw,
  "High-Precision Cutting": Crosshair,
  "Optimized Cutting Quality": ScanLine,
  "Accurate Backgauge Positioning": Ruler,
  "Versatile Material Cutting": Layers3,
  "Reliable Hydraulic Performance": Droplets,
  "Welded Steel Frame": Construction,
  "Hydraulic Transmission": Droplets,
  "Hydraulic Cylinder Drive": Droplets,
  "Hold-down Cylinders": GripHorizontal,
  "Back Gauge System": Ruler,
  "Front Support and Squaring Arm": PanelsTopLeft,
  "Rigid Welded Construction": Construction,
  "Easy Operation & Maintenance": Wrench,
  "Consistent Cutting Quality": ScissorsLineDashed,
  "Proven Swing-Beam Design": RotateCw,
  "Cost-Effective Production": BadgeDollarSign,
  "Consistent Thin-Sheet Cutting": ScissorsLineDashed,
  "Repeatable Cutting Dimensions": Ruler,
  "Practical Everyday Operation": Gauge,
  "Simplified Routine Maintenance": Wrench,
  "Compact Machine Design": Minimize2,
  "Motorized Shearing Operation": Cog,
  "Simple Mechanical Maintenance": Wrench,
  "Manual Foot-Pedal Operation": Footprints,
  "Rigid Steel Construction": Construction,
  "Simple Operation & Maintenance": Wrench,
  "Economical Small-Batch Production": Boxes,
};
const obsoleteOverviewLabels = new Set(["Working range", "Material", "Drive", "Configuration"]);
const hydraulicSectionOrder = [
  "overview",
  "product-details",
  "core-advantages",
  "material-versatility",
  "technical-specifications",
  "optional-configurations",
  "industry-applications",
  "faq",
  "related-products",
  "request-a-quote",
] satisfies readonly ProductDetailAnchor[];
const bendingSectionOrder = [
  "overview",
  "product-details",
  "core-advantages",
  "material-versatility",
  "technical-specifications",
  "optional-configurations",
  "industry-applications",
  "request-a-quote",
] satisfies readonly ProductDetailAnchor[];
const footShearSectionOrder = [
  "overview",
  "product-details",
  "core-advantages",
  "material-versatility",
  "technical-specifications",
  "industry-applications",
  "faq",
  "related-products",
  "request-a-quote",
] satisfies readonly ProductDetailAnchor[];

function Backdrop({ src }: { src: string }) {
  return <Image src={src} alt="" fill sizes="100vw" className="-z-10 object-cover object-center" />;
}

function SectionHeading({ eyebrow, title, description, highlight }: { eyebrow: string; title: string; description?: string; highlight?: string }) {
  const parts = highlight && title.includes(highlight) ? title.split(highlight) : null;
  return <header className="max-w-5xl">
    <div className={sectionEyebrowClass}><span className="text-xl tracking-[-0.35em] text-[#80C900]">{"///"}</span><span>{eyebrow}</span><span aria-hidden="true" className="h-0.5 w-11 bg-[#80C900] md:h-[3px] md:w-[86px]" /></div>
    <h2 data-hydraulic-section-heading className={sectionTitleClass}>{parts ? <>{parts[0]}<span className="text-[#68AA00]">{highlight}</span>{parts.slice(1).join(highlight)}</> : title}</h2>
    {description ? <p data-hydraulic-section-description className={sectionDescriptionClass}>{description}</p> : null}
    <span aria-hidden="true" className="mt-7 block h-1 w-16 bg-[#80C900]" />
  </header>;
}

function MachineImage({ src, alt, priority = false, responsive = false, className = "" }: { src: string; alt: string; priority?: boolean; responsive?: boolean; className?: string }) {
  const mobileImage = responsive ? thumbnail(src) : src;
  const responsiveMedia = mobileImage !== src;
  const image = <Image
    unoptimized={isCmsMedia(src)}
    src={src}
    alt={alt}
    fill
    priority={priority && !responsiveMedia}
    loading={responsiveMedia ? "eager" : undefined}
    fetchPriority={priority && responsiveMedia ? "high" : undefined}
    sizes="(min-width: 1024px) 55vw, 100vw"
    className={`object-contain drop-shadow-[0_26px_34px_rgba(48,57,65,0.18)] ${className}`}
  />;
  return responsiveMedia ? <picture><source media="(max-width: 767px)" srcSet={mobileImage} />{image}</picture> : image;
}

export function HydraulicGuillotineProductDetailPage({ content }: { content: ProductDetailPageContent }) {
  const sections = content.sections;
  const background = content.hero.backgroundImage;
  const isGuillotine = content.slug === "hydraulic-guillotine-shear";
  const isFootShear = content.slug === "foot-shear";
  const isBendingPage = isBendingGuillotineTarget(content.slug);
  const folding = isFoldingMachine(content.slug);
  const hasBendingBreadcrumb = folding || isHydraulicPressBrake(content.slug) && Boolean(sections.faq);
  const isHydraulicBrake = isHydraulicPressBrake(content.slug) && Boolean(sections.faq);
  const brakeIcons = isHydraulicPressBrake(content.slug) ? pressBrakeIcons[content.slug] : undefined;
  const faqSection = sections.faq ?? (isBendingPage ? null : shearingFaqForProduct(content.slug));
  const relatedSection = sections["related-products"] ?? (isBendingPage ? null : shearingRelatedProductsForProduct(content.slug));
  const sectionOrder: readonly ProductDetailAnchor[] = folding
    ? ["overview", "product-details", "core-advantages", "material-versatility", "technical-specifications", "industry-applications", ...(faqSection ? ["faq"] as const : []), ...(relatedSection ? ["related-products"] as const : []), "request-a-quote"]
    : isBendingPage
    ? isHydraulicBrake
      ? [...bendingSectionOrder.filter((anchor) => anchor !== "request-a-quote"), ...(faqSection ? ["faq"] as const : []), ...(relatedSection ? ["related-products"] as const : []), "request-a-quote"]
      : bendingSectionOrder
    : isFootShear
    ? sections["related-products"]
      ? footShearSectionOrder
      : footShearSectionOrder.filter((anchor) => anchor !== "related-products")
    : hydraulicSectionOrder;
  const heroTitle = content.slug === SMALL_ELECTRIC_PRODUCT_DATA_SLUG
    ? "Small Electric Shearing Machine"
    : content.hero.title;
  const inquiryProductName = shearingInquiryProductName(content.slug, heroTitle);
  const inquiryContent = {
    ...sections["request-a-quote"],
    formDescription: resolveShearingInquiryDescription(
      content.slug,
      inquiryProductName,
      sections["request-a-quote"].formDescription,
    ),
  };
  const overviewDescription = !isBendingPage
    && sections.overview.description.trim() === HYDRAULIC_GUILLOTINE_OBSOLETE_OVERVIEW_DESCRIPTION
    ? ""
    : sections.overview.description;
  const overviewHighlights = isBendingPage
    ? sections.overview.highlights
    : sections.overview.highlights.filter((item) => !obsoleteOverviewLabels.has(item.label));
  const coreAdvantagesTitle = content.slug === SMALL_ELECTRIC_PRODUCT_DATA_SLUG
    && sections["core-advantages"].title === "Why Choose a Hydraulic Guillotine Shear?"
    ? "Why Choose a Small Electric Shearing Machine?"
    : sections["core-advantages"].title;
  const coreAdvantagesHighlight = coreAdvantagesTitle.includes("Small Electric Shearing Machine?")
    ? "Small Electric Shearing Machine?"
    : coreAdvantagesTitle.includes("Hydraulic Guillotine Shear?")
    ? "Hydraulic Guillotine Shear?"
    : coreAdvantagesTitle.includes("Hydraulic Swing Beam Shear?")
      ? "Hydraulic Swing Beam Shear?"
      : undefined;
  const productUrl = productPublicUrl(content.slug);
  const legacyProductSchema = { "@context": "https://schema.org", "@type": "Product", name: heroTitle, description: content.seo.description, image: `https://www.zyroncnc.com${content.hero.image}`, url: productUrl, brand: { "@type": "Brand", name: "ZYRON" } };
  const legacyBreadcrumbSchema = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.zyroncnc.com/" },
    { "@type": "ListItem", position: 2, name: "Products", item: "https://www.zyroncnc.com/products" },
    { "@type": "ListItem", position: 3, name: heroTitle, item: productUrl },
  ] };
  const bendingHeroTitleLines = folding ? null : bendingGuillotineHeroTitleLines(content.slug, heroTitle);
  const shearingHeroTitleParts = heroTitle.includes("Shearing Machine") ? heroTitle.split("Shearing Machine") : null;
  const heroTitleLines = bendingHeroTitleLines ?? (shearingHeroTitleParts
    ? [
        shearingHeroTitleParts[0].trim(),
        `Shearing Machine${shearingHeroTitleParts.slice(1).join("Shearing Machine").trim() ? ` ${shearingHeroTitleParts.slice(1).join("Shearing Machine").trim()}` : ""}`,
      ] as const
    : null);

  return <div data-hydraulic-shear-detail data-hydraulic-guillotine-detail={isGuillotine ? "true" : undefined} data-product-detail-page={content.slug} className="overflow-x-clip bg-white text-[#343A43]">
    {isBendingPage && !hasBendingBreadcrumb ? <>
      <script data-product-schema type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(legacyProductSchema) }} />
      <script data-breadcrumb-schema type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(legacyBreadcrumbSchema) }} />
    </> : <ProductDetailStructuredData content={content} pageName={heroTitle} />}

    {(!isBendingPage || hasBendingBreadcrumb) ? <nav aria-label="Breadcrumb" className="border-b border-[#E1E5E8] bg-white px-5 py-3 text-sm text-[#59616A] sm:px-8">
      <ol className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2">
        <li><Link className="transition hover:text-[#5F9500]" href="/">Home</Link></li>
        <li aria-hidden="true">/</li>
        <li><Link className="transition hover:text-[#5F9500]" href="/products">Products</Link></li>
        <li aria-hidden="true">/</li>
        <li><Link className="transition hover:text-[#5F9500]" href={hasBendingBreadcrumb ? "/products/series/bending-machines" : "/products/series/shearing-machines"}>{hasBendingBreadcrumb ? "Bending Machines" : "Shearing Machines"}</Link></li>
        <li aria-hidden="true">/</li>
        <li aria-current="page" className="font-semibold text-[#343A43]">{heroTitle}</li>
      </ol>
    </nav> : null}

    <header className="relative isolate overflow-hidden px-5 py-14 sm:px-8 lg:min-h-[720px] lg:py-20">
      <Backdrop src={background} />
      <div className="mx-auto grid max-w-[1440px] gap-10 lg:min-h-[560px] lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
        <div className="relative z-10 max-w-[680px]">
          <div className="flex items-center gap-4 text-sm font-bold uppercase tracking-[0.16em] text-[#3B424B]"><span className="text-xl tracking-[-0.35em] text-[#80C900]">{"///"}</span><span>{isFoldingMachine(content.slug) ? `${foldingSeriesCodes[content.slug]} · ` : ""}{content.hero.eyebrow}</span><span aria-hidden="true" className="h-px w-28 bg-[#80C900]" /></div>
          <h1 className="mt-8 text-[clamp(1.8rem,9vw,3rem)] font-bold leading-[0.98] tracking-[-0.05em] text-[#3E444D] sm:text-[clamp(2.75rem,6vw,4rem)] lg:text-[clamp(2.75rem,4.25vw,4.1rem)]">{heroTitleLines ? <><span data-hydraulic-hero-title-line className={isHydraulicBrake ? "block" : "block whitespace-nowrap"}>{heroTitleLines[0]}</span>{" "}<span data-hydraulic-hero-title-line className={isHydraulicBrake ? "block text-[#68AA00]" : "block whitespace-nowrap text-[#68AA00]"}>{heroTitleLines[1]}</span></> : heroTitle}</h1>
          {content.hero.tagline ? <p className="mt-6 text-2xl font-bold leading-tight text-[#3E444D] sm:text-3xl">{content.hero.tagline}</p> : null}
          <span aria-hidden="true" className="mt-7 block h-1 w-16 bg-[#80C900]" />
          <div className="mt-7 space-y-4 text-base leading-7 text-[#3E444D] sm:text-lg sm:leading-8">{content.hero.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
          <ul className="mt-8 grid gap-3 sm:grid-cols-3">{content.hero.highlights.map((highlight, index) => {
            const Icon = shearingFeatureIcons[highlight] ?? heroIcons[index] ?? BadgeCheck;
            return <li key={highlight} className="flex items-center gap-3 rounded-xl border border-[#D8DDE2] bg-white/80 p-4 shadow-sm backdrop-blur">{folding ? null : brakeIcons ? <PressBrakeFeatureIcon slot="hero" iconKey={pressBrakeIconFor(brakeIcons.hero, highlight, "sliders")} /> : <ProductFeatureIcon glyph={Icon} slot="hero" />}<span className="text-sm font-bold leading-tight">{highlight}</span></li>;
          })}</ul>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link href={content.hero.primaryCta.href} className="inline-flex min-h-14 items-center gap-4 rounded-lg bg-[#80C900] px-8 font-bold text-white shadow-[0_10px_22px_rgba(100,165,0,0.2)] transition hover:bg-[#6FB500] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#80C900] focus-visible:ring-offset-2">{content.hero.primaryCta.label}<ArrowRight className="size-5" /></Link>
            <Link href={content.hero.secondaryCta.href} className="inline-flex min-h-14 items-center gap-4 rounded-lg border-2 border-[#59616A] bg-white/80 px-8 font-bold transition hover:border-[#80C900] hover:text-[#5F9500] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#80C900] focus-visible:ring-offset-2">{content.hero.secondaryCta.label}<ArrowRight className="size-5" /></Link>
          </div>
        </div>
        <figure className="relative mx-auto aspect-[1.25/1] w-full max-w-[820px] lg:translate-y-8"><MachineImage src={content.hero.image} alt={content.hero.imageAlt} priority responsive={hasBendingBreadcrumb} className={folding ? "" : "scale-[1.08]"} /></figure>
      </div>
    </header>

    <ProductDetailStickyNav key={content.slug} anchors={sectionOrder} preserveHash={hasBendingBreadcrumb} foldedParts={folding} />

    <main>
      <section id="overview" className={sectionClass}>
        <Backdrop src={background} />
        <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[0.84fr_1.16fr] lg:items-center">
          <div>
            <SectionHeading eyebrow={sections.overview.eyebrow} title={sections.overview.title} highlight="Shearing Machine" description={overviewDescription} />
            <div className="mt-8 space-y-5 text-base leading-[1.55] text-[#3E444D] md:text-[17px] xl:text-lg">{sections.overview.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
            <Link href={content.hero.secondaryCta.href} className="mt-8 inline-flex min-h-14 items-center gap-4 rounded-lg bg-[#80C900] px-8 font-bold text-white transition hover:bg-[#6FB500]">{content.hero.secondaryCta.label}<ArrowRight className="size-5" /></Link>
          </div>
          <div className="self-center">
            <figure className="relative mx-auto aspect-[1.55/1] w-full self-center"><MachineImage src={sections.overview.image.src} alt={sections.overview.image.alt} /></figure>
            <div className="grid gap-4 sm:grid-cols-3">{overviewHighlights.map((item, index) => {
              const Icon = shearingFeatureIcons[item.label] ?? overviewIcons[index] ?? BadgeCheck;
              return <article key={item.label} className="rounded-xl border border-[#D9DEE3] bg-white/85 p-5 shadow-sm"><div className="flex items-center gap-3">{folding && item.foldingIcon ? <FoldingFeatureIcon slot="overview" icon={item.foldingIcon} /> : brakeIcons ? <PressBrakeFeatureIcon slot="overview" iconKey={item.iconKey ?? pressBrakeIconFor(brakeIcons.overview, item.label, "sliders")} /> : item.image ? <CardImage src={item.image} alt={item.imageAlt ?? ""} size={56} /> : <ProductFeatureIcon glyph={Icon} slot="overview" />}<h3 className="font-bold leading-tight">{item.label}</h3></div><p className="mt-3 text-sm leading-6 text-[#555D65]">{item.value}</p></article>;
            })}</div>
          </div>
        </div>
      </section>

      <ProductDetailsSection content={content} background={background} maxItems={isFootShear ? 4 : 6} twoColumn={isFootShear} />

      <section id="core-advantages" className={sectionClass}>
        <Backdrop src={background} />
        <div className="mx-auto max-w-[1440px]">
          <SectionHeading eyebrow={sections["core-advantages"].eyebrow} title={coreAdvantagesTitle} highlight={coreAdvantagesHighlight} description={isBendingPage ? sections["core-advantages"].description : sections["core-advantages"].description || HYDRAULIC_GUILLOTINE_SECTION_DESCRIPTIONS["core-advantages"]} />
          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{sections["core-advantages"].items.map((item, index) => {
            const Icon = shearingFeatureIcons[item.title] ?? advantageIcons[index] ?? Settings;
            return <article key={item.id} className="relative min-h-[270px] overflow-hidden rounded-2xl border border-[#D3D9DE] bg-white/85 p-8 shadow-[0_12px_28px_rgba(60,70,78,0.07)]"><span className="absolute left-0 top-0 rounded-br-2xl bg-[#ECF7DC] px-6 py-3 text-2xl font-bold text-[#3E444D]">{String(index + 1).padStart(2, "0")}</span>{folding && item.foldingIcon ? <FoldingFeatureIcon slot="advantage" icon={item.foldingIcon} /> : brakeIcons ? <PressBrakeFeatureIcon slot="advantage" iconKey={item.iconKey ?? pressBrakeIconFor(brakeIcons.advantages, item.title, "wrench")} /> : item.image ? <div className="relative ml-auto h-20 w-28"><Image unoptimized={isCmsMedia(item.image)} src={item.image} alt={item.imageAlt} fill sizes="112px" className="object-contain" /></div> : <ProductFeatureIcon glyph={Icon} slot="advantage" />}<h3 className="mt-6 text-2xl font-bold">{item.title}</h3><span aria-hidden="true" className="mt-4 block h-1 w-14 bg-[#80C900]" /><p className="mt-4 leading-7 text-[#4C545C]">{item.description}</p></article>;
          })}</div>
        </div>
      </section>

      <section id="material-versatility" className={sectionClass}>
        <Backdrop src={background} />
        <div className="mx-auto max-w-[1440px]">
          <SectionHeading eyebrow={sections["material-versatility"].eyebrow} title={sections["material-versatility"].title} description={isBendingPage ? sections["material-versatility"].description : sections["material-versatility"].description || HYDRAULIC_GUILLOTINE_SECTION_DESCRIPTIONS["material-versatility"]} />
          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {sections["material-versatility"].items.map((item) => (
              <article
                key={item.id}
                data-material-versatility-card
                data-material-layout={isBendingPage ? "image-above-copy" : "image-beside-copy"}
                className={isBendingPage
                  ? "overflow-hidden rounded-2xl border border-[#D4D9DE] bg-white/90 shadow-sm"
                  : "grid min-h-[190px] overflow-hidden rounded-2xl border border-[#D4D9DE] bg-white/90 shadow-sm sm:grid-cols-[42%_58%]"}
              >
                {item.image && (!folding || isApprovedFoldingWorkpiece(item.image)) ? (
                  <div
                    data-material-image
                    className={folding ? "relative aspect-[3/2] w-full bg-[#22262B]" : isBendingPage
                      ? "relative aspect-[1.45/1] w-full bg-[#F4F6F7]"
                      : "relative min-h-44 bg-[#F4F6F7]"}
                  >
                    <Image
                      unoptimized={isCmsMedia(item.image)}
                      src={item.image}
                      alt={resolveShearingImageAlt({ slug: content.slug, kind: "material", label: item.material, currentAlt: item.imageAlt })}
                      fill
                      sizes={isBendingPage
                        ? "(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                        : "(min-width: 1280px) 14vw, (min-width: 640px) 21vw, 100vw"}
                      className={folding ? "object-contain" : "object-cover"}
                    />
                  </div>
                ) : null}
                <div data-material-copy className="p-6">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-xl font-bold">{item.material}</h3>
                    {item.verified && !hasBendingBreadcrumb ? <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF8E2] px-2 py-1 text-xs font-bold text-[#5F9500]"><CheckCircle2 className="size-4" />Verified</span> : null}
                  </div>
                  <span aria-hidden="true" className="mt-4 block h-1 w-10 bg-[#80C900]" />
                  <p className="mt-4 text-sm leading-6 text-[#4D555D]">{item.capability}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-8 rounded-xl border border-[#A7D566] bg-white/80 px-6 py-5 text-sm font-semibold leading-6 text-[#454C54]">{sections["material-versatility"].note}</p>
        </div>
      </section>

      <section id="technical-specifications" className={sectionClass}>
        <Backdrop src={background} />
        <div className="mx-auto max-w-[1440px]">
          <SectionHeading eyebrow={sections["technical-specifications"].eyebrow} title={sections["technical-specifications"].title} highlight="Technical Parameters" description={sections["technical-specifications"].description} />
          {sections["technical-specifications"].columns.length ? <div className="mt-12 overflow-x-auto rounded-2xl border border-[#D9DEE2] bg-white/90 p-3 shadow-[0_12px_30px_rgba(60,70,78,0.08)]"><table aria-label={sections["technical-specifications"].title} className="min-w-full border-collapse text-left">{folding ? <caption className="sr-only">{sections["technical-specifications"].title}</caption> : null}<thead><tr>{sections["technical-specifications"].columns.map((column) => <th key={column.key} scope="col" className="border-r border-white bg-[#70B500] px-5 py-4 text-sm font-bold text-white first:rounded-l-xl last:rounded-r-xl last:border-r-0">{column.label}{column.unit ? <span className="block">({column.unit})</span> : null}</th>)}</tr></thead><tbody>{sections["technical-specifications"].rows.map((row) => <tr key={row.id} className="odd:bg-white even:bg-[#F0F2F4]">{sections["technical-specifications"].columns.map((column, columnIndex) => columnIndex === 0 ? <th key={column.key} scope="row" className="border-r border-[#D8DDE1] px-5 py-4 font-bold whitespace-nowrap">{row.cells[column.key]}</th> : <td key={column.key} className="border-r border-[#D8DDE1] px-5 py-4 last:border-r-0 whitespace-nowrap">{row.cells[column.key]}</td>)}</tr>)}</tbody></table></div> : <p className="mt-10 rounded-xl border border-dashed border-[#B7BEC5] bg-white/80 p-8">Technical data is pending administrator verification.</p>}
          {sections["technical-specifications"].note ? <p className="mt-5 text-sm italic leading-7 text-[#59616A]">{sections["technical-specifications"].note}</p> : null}
          <EditorialLinks links={sections["technical-specifications"].links} />
        </div>
      </section>

      {!isFootShear && !folding ? <section id="optional-configurations" className={sectionClass}>
        <Backdrop src={background} />
        <div className="mx-auto max-w-[1440px]">
          <SectionHeading eyebrow={sections["optional-configurations"].eyebrow} title={sections["optional-configurations"].title} highlight="Machine Upgrades" description={sections["optional-configurations"].description} />
          <div data-optional-configurations-grid className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sections["optional-configurations"].items.slice(0, isHydraulicBrake ? undefined : 6).map((item) => (
              <article key={item.id} className="overflow-hidden rounded-2xl border border-[#D5DADE] bg-white/90 shadow-sm">
                {item.image ? (
                  <div className="relative aspect-[1.45/1] bg-[#F4F6F7]">
                    <Image
                      unoptimized={isCmsMedia(item.image)}
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover object-center"
                    />
                    <span className="absolute right-3 top-3 rounded-full border border-[#80C900] bg-white/90 px-3 py-1 text-[10px] font-bold uppercase text-[#5F9500]">
                      {item.availability}
                    </span>
                  </div>
                ) : null}
                <div className="p-6">
                  <h3 className="text-xl font-bold leading-tight">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#4D555D]">{item.description}</p>
                  <span aria-hidden="true" className="mt-5 block h-1 w-12 bg-[#80C900]" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section> : null}

      <section id="industry-applications" className={sectionClass}>
        <Backdrop src={background} />
        <div className="mx-auto max-w-[1440px]">
          <SectionHeading eyebrow={sections["industry-applications"].eyebrow} title={sections["industry-applications"].title} highlight="Add Value" description={isBendingPage ? sections["industry-applications"].description : sections["industry-applications"].description || HYDRAULIC_GUILLOTINE_SECTION_DESCRIPTIONS["industry-applications"]} />
          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{sections["industry-applications"].items.map((item, index) => {
            const card = <>
              {item.image ? <div className={folding ? "relative aspect-[5/3] bg-[#F4F6F7]" : "relative aspect-[1.9/1] bg-[#F4F6F7]"}><Image unoptimized={isCmsMedia(item.image)} src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover transition duration-300 group-hover:scale-[1.03]" /></div> : null}
              <article className="p-6"><div className="flex items-start gap-4"><span className="rounded-md bg-[#70B500] px-4 py-2 font-bold text-white">{String(index + 1).padStart(2, "0")}</span><h3 className="text-xl font-bold leading-tight">{item.title}</h3></div><p className="mt-4 text-sm leading-6 text-[#4D555D]">{item.description}</p>{item.linkLabel && item.href ? <span className="mt-4 block font-semibold text-[#426600]">{item.linkLabel}</span> : null}</article>
            </>;
            const className = "overflow-hidden rounded-2xl border border-[#D6DBDF] bg-white/90 shadow-sm";
            return item.href
              ? <Link key={item.id} href={item.href} className={`group ${className} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#80C900]`}>{card}</Link>
              : <div key={item.id} className={className}>{card}</div>;
          })}</div>
        </div>
      </section>

      {faqSection ? <ProductFaqSection section={faqSection} background={background} /> : null}

      {relatedSection ? <RelatedProductsSection section={relatedSection} background={background} twoCards={hasBendingBreadcrumb} /> : null}

      <section id="request-a-quote" className={sectionClass}>
        <Backdrop src={background} />
        <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-start">
          <div><SectionHeading eyebrow={sections["request-a-quote"].eyebrow} title={sections["request-a-quote"].title} highlight="Solution for Your Workshop?" description={sections["request-a-quote"].description} /><div className="mt-10 grid gap-4">{sections["request-a-quote"].services.map((service, index) => {
            const Icon = [Gauge, Layers3, Settings, BadgeCheck][index] ?? Wrench;
            return <article key={service.id} className="grid grid-cols-[82px_48px_1fr] items-center overflow-hidden rounded-xl border border-[#D5DADF] bg-white/90 shadow-sm"><span className="flex h-full min-h-24 items-center justify-center bg-[#80C900] text-3xl font-bold text-white">{service.number}</span>{folding && service.foldingIcon ? <FoldingFeatureIcon slot="quote" icon={service.foldingIcon} /> : brakeIcons ? <PressBrakeQuoteIcon serviceId={service.id} /> : service.image ? <div className="mx-auto"><CardImage src={service.image} alt={service.imageAlt ?? ""} size={44} /></div> : <ProductFeatureIcon glyph={Icon} slot="quote" />}<div className="border-l border-[#CBD1D6] p-4"><h3 className="text-lg font-bold">{service.title}</h3><p className="mt-1 text-sm leading-5 text-[#555D65]">{service.description}</p></div></article>;
          })}</div></div>
          <ProductDetailInquiry content={inquiryContent} productName={inquiryProductName} productId={content.productId} slug={content.slug} />
        </div>
      </section>
    </main>
  </div>;
}

function thumbnail(src: string) {
  return /^\/api\/media\/[a-z0-9_-]+$/i.test(src) ? `${src}?variant=thumbnail` : src;
}

function CardImage({ src, alt, size }: { src: string; alt: string; size: number }) {
  return <Image unoptimized={isCmsMedia(src) || src.endsWith(".svg")} src={thumbnail(src)} alt={alt} width={size} height={size} sizes={`${size}px`} className="aspect-square shrink-0 rounded object-contain" />;
}

function EditorialLinks({ links }: { links?: { label: string; href: string }[] }) {
  return links?.length ? <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3">{links.map((item) => <li key={item.href}><Link href={item.href} className="font-semibold text-[#426600] underline underline-offset-4">{item.label}</Link></li>)}</ul> : null;
}

function ProductDetailsSection({ content, background, maxItems = 6, twoColumn = false }: { content: ProductDetailPageContent; background: string; maxItems?: number; twoColumn?: boolean }) {
  const section = content.sections["product-details"];
  const folding = isFoldingMachine(content.slug);
  const showDescription = folding || isHydraulicPressBrake(content.slug) && Boolean(content.sections.faq);
  const items = section.items.slice(0, maxItems);

  return <section id="product-details" className={sectionClass}>
    <Backdrop src={background} />
    <div className="mx-auto max-w-[1440px]">
      <SectionHeading eyebrow={section.eyebrow} title={section.title} description={section.description} />

      {folding && section.machineFigure ? <div className="mt-10 grid items-center gap-8 lg:grid-cols-2">
        <figure className="relative aspect-[4/3] min-w-0"><MachineImage src={section.machineFigure.src} alt={section.machineFigure.alt} responsive /></figure>
        <ol className="grid gap-3">{items.map((item, index) => <li key={item.id} className="flex gap-4 rounded-xl border border-[#D5DADF] bg-white/90 p-4">
          <span aria-hidden="true" className="font-bold text-[#5F9500]">{String(index + 1).padStart(2, "0")}</span>
          <div><h3 className="font-bold">{item.componentName}</h3><p className="mt-1 text-sm leading-6 text-[#4D555D]">{item.technicalDescription}</p></div>
        </li>)}</ol>
      </div> : <div data-product-details-grid className={`mt-12 grid gap-6 md:grid-cols-2 ${twoColumn ? "xl:grid-cols-2" : "xl:grid-cols-3"} xl:gap-8`}>
        {items.map((item) => <article data-product-detail-feature-card key={item.id} className="group overflow-hidden bg-white shadow-[0_12px_30px_rgba(52,58,67,0.08)] focus-within:ring-2 focus-within:ring-[#80C900]">
          <figure data-product-detail-image className="relative aspect-[4/3] overflow-hidden bg-[#E9EDF0]">
            <Image
              unoptimized={isCmsMedia(item.image)}
              src={item.image || content.hero.image}
              alt={resolveShearingImageAlt({
                slug: content.slug,
                kind: "component",
                label: item.componentName,
                currentAlt: item.alt || item.componentName,
              })}
              fill
              sizes="(min-width: 1280px) 430px, (min-width: 768px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035] motion-reduce:transform-none motion-reduce:transition-none"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_bottom,rgba(32,37,43,0)_0%,rgba(32,37,43,0.4)_34%,rgba(32,37,43,0.68)_100%)] px-5 pb-3 pt-7 sm:px-6">
              <h3 title={item.componentName} className={`text-base font-bold leading-7 text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.55)] sm:text-lg ${folding ? "" : "truncate whitespace-nowrap"}`}>
                {item.componentName}
              </h3>
            </figcaption>
          </figure>
          {showDescription ? <p className="p-5 text-sm leading-6 text-[#4D555D]">{item.technicalDescription}</p> : null}
        </article>)}
      </div>}
      <EditorialLinks links={section.links} />
    </div>
  </section>;
}

function RelatedProductsSection({
  section,
  background,
  twoCards = false,
}: {
  section: NonNullable<ProductDetailPageContent["sections"]["related-products"]> | ShearingRelatedSection;
  background: string;
  twoCards?: boolean;
}) {
  return <section id="related-products" className={sectionClass}>
    <Backdrop src={background} />
    <div className="mx-auto max-w-[1440px]">
      <SectionHeading eyebrow={section.eyebrow} title={section.title} description={section.description} />
      <div className={`mt-12 grid gap-5 sm:grid-cols-2 ${twoCards ? "max-w-5xl" : "xl:grid-cols-4"}`}>
        {section.items.map((item) => <Link
          data-testid="related-machine-card"
          key={item.id}
          href={item.href}
          aria-label={twoCards ? `${item.ctaLabel} about ${item.title}` : undefined}
          className="group flex min-h-full flex-col overflow-hidden rounded-2xl border border-[#D5DADE] bg-white/90 shadow-[0_12px_28px_rgba(60,70,78,0.07)] transition hover:-translate-y-1 hover:border-[#A7D566] hover:shadow-[0_18px_34px_rgba(60,70,78,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#80C900] motion-reduce:transform-none"
        >
          <div className="relative aspect-[1.45/1] overflow-hidden bg-[#F4F6F7]">
            <Image
              unoptimized={isCmsMedia(item.image)}
              src={item.image}
              alt={item.imageAlt}
              fill
              sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-contain p-4 transition duration-300 group-hover:scale-[1.03] motion-reduce:transform-none"
            />
          </div>
          <div className="flex flex-1 flex-col p-6">
            <h3 className="text-xl font-bold leading-tight text-[#343A43]">{item.title}</h3>
            <p className="mt-3 flex-1 text-sm leading-6 text-[#4D555D]">{item.description}</p>
            <span className="mt-6 inline-flex items-center gap-2 font-bold text-[#5F9500]">{item.ctaLabel}<ArrowRight className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" /></span>
          </div>
        </Link>)}
      </div>
    </div>
  </section>;
}

function ProductFaqSection({ section, background }: { section: ShearingProductFaqSection; background: string }) {
  return <section id="faq" className={sectionClass}>
    <Backdrop src={background} />
    <div className="mx-auto max-w-[1440px]">
      <SectionHeading eyebrow={section.eyebrow} title={section.title} description={section.description} />
      <div className="mt-12 divide-y divide-[#D6DBDF] border-y border-[#D6DBDF] bg-white/75 px-5 sm:px-8">
        {section.items.map((item, index) => <details key={item.id} className="group">
          <summary className="flex min-h-20 cursor-pointer list-none items-center justify-between gap-5 py-5 font-bold text-[#343A43] marker:content-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#80C900]">
            <span className="flex items-start gap-4"><span className="font-mono text-[#68AA00]">{String(index + 1).padStart(2, "0")}</span><span>{item.question}</span></span>
            <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-[#68AA00] transition-transform group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <p className="max-w-5xl pb-6 pl-10 pr-8 text-sm leading-7 text-[#59616A] sm:text-base sm:leading-8">{item.answer}</p>
        </details>)}
      </div>
    </div>
  </section>;
}
