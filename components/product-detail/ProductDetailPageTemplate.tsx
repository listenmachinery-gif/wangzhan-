import Image from "next/image";
import Link from "next/link";

import { ProductDetailInquiry } from "@/components/product-detail/ProductDetailInquiry";
import { ProductDetailStickyNav } from "@/components/product-detail/ProductDetailStickyNav";
import type { ProductDetailPageContent } from "@/lib/product-detail/schema";

function json(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function Heading({ eyebrow, title, description, light = false }: { eyebrow: string; title: string; description: string; light?: boolean }) {
  return <div className="max-w-3xl"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#5F9500]">{eyebrow}</p><h2 className={`mt-4 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl ${light ? "text-white" : "text-[#22262B]"}`}>{title}</h2>{description ? <p className={`mt-5 text-base leading-8 ${light ? "text-white/70" : "text-neutral-600"}`}>{description}</p> : null}</div>;
}

const sectionClass = "scroll-mt-36 px-5 py-20 sm:px-8 lg:py-28";

export function ProductDetailPageTemplate({ content }: { content: ProductDetailPageContent }) {
  const sections = content.sections;
  const productUrl = `https://www.zyroncnc.com/products/${content.slug}`;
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

      <header className="relative isolate overflow-hidden bg-[#202328] px-5 py-16 text-white sm:px-8 lg:min-h-[700px] lg:py-24">
        <Image data-product-hero-background src={content.hero.backgroundImage} alt="" fill priority sizes="100vw" className="-z-30 object-cover" />
        <div className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,rgba(11,14,17,.96)_0%,rgba(16,20,24,.86)_43%,rgba(16,20,24,.28)_100%)]" />
        <div className="absolute inset-y-0 right-0 -z-10 hidden w-[48%] bg-[radial-gradient(circle_at_center,rgba(128,201,0,0.16),transparent_64%)] lg:block" />
        <div className="mx-auto grid max-w-[1440px] gap-10 lg:min-h-[510px] lg:grid-cols-[0.88fr_1.12fr] lg:items-center">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#5F9500]">{content.hero.eyebrow}</p>
            <h1 className="mt-5 text-5xl font-semibold leading-[1.03] tracking-[-0.035em] text-white sm:text-6xl xl:text-7xl">{content.hero.title}</h1>
            <div className="mt-6 space-y-3 text-lg leading-8 text-white/70">{content.hero.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-3">{content.hero.highlights.map((highlight) => <li key={highlight} className="border-l-2 border-[#80C900] pl-3 text-sm font-semibold text-white/80">{highlight}</li>)}</ul>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={content.hero.primaryCta.href} className="inline-flex min-h-12 items-center bg-[#80C900] px-6 text-sm font-semibold text-[#15191D] transition hover:bg-[#91DF12]">{content.hero.primaryCta.label}</Link>
              <Link href={content.hero.secondaryCta.href} className="inline-flex min-h-12 items-center border border-white/45 px-6 text-sm font-semibold text-white transition hover:border-[#80C900] hover:text-[#80C900]">{content.hero.secondaryCta.label}</Link>
            </div>
          </div>
          <figure className="relative mx-auto aspect-[4/3] w-full max-w-[760px] overflow-hidden">
            <Image src={content.hero.image} alt={content.hero.imageAlt} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-contain drop-shadow-[0_28px_38px_rgba(20,30,35,0.2)]" style={{ objectPosition: content.hero.imagePosition, transform: `scale(${content.hero.imageScale})` }} />
            {content.hero.imageCaption ? <figcaption className="absolute bottom-0 left-0 bg-white/85 px-3 py-2 text-xs text-neutral-600 backdrop-blur">{content.hero.imageCaption}</figcaption> : null}
          </figure>
        </div>
      </header>

      <ProductDetailStickyNav />

      <main>
        <section id="overview" className={`${sectionClass} bg-white`}>
          <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-2 lg:items-center">
            <div><Heading {...sections.overview} /><div className="mt-7 space-y-4 leading-8 text-neutral-600">{sections.overview.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>{sections.overview.highlights.length ? <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-5">{sections.overview.highlights.map((item) => <div key={item.label} className="border-t border-neutral-300 pt-4"><dt className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">{item.label}</dt><dd className="mt-2 font-semibold text-[#22262B]">{item.value}</dd></div>)}</dl> : null}</div>
            <figure><div className="relative aspect-[4/3] bg-[#F5F6F7]"><Image src={sections.overview.image.src} alt={sections.overview.image.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain p-5" /></div>{sections.overview.image.caption ? <figcaption className="mt-3 text-sm text-neutral-500">{sections.overview.image.caption}</figcaption> : null}</figure>
          </div>
        </section>

        <section id="core-advantages" className={`${sectionClass} bg-[#11171D]`}>
          <div className="mx-auto max-w-[1440px]"><Heading {...sections["core-advantages"]} light /><div className="mt-12 grid gap-px bg-white/15 md:grid-cols-2 xl:grid-cols-4">{sections["core-advantages"].items.map((item, index) => <article key={item.id} className="overflow-hidden bg-[#11171D]">{item.image ? <div className="relative aspect-[4/3] bg-white/5"><Image src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw" className="object-contain p-4" /></div> : null}<div className="p-7"><span className="text-sm font-semibold text-[#80C900]">{String(index + 1).padStart(2, "0")}</span><h3 className="mt-5 text-2xl font-semibold text-white">{item.title}</h3><p className="mt-3 text-sm leading-7 text-white/65">{item.description}</p></div></article>)}</div></div>
        </section>

        <section id="product-details" className={`${sectionClass} bg-[#F5F6F7]`}>
          <div className="mx-auto max-w-[1440px]"><Heading {...sections["product-details"]} /><div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{sections["product-details"].items.map((item) => <article key={item.id} className="overflow-hidden border border-neutral-200 bg-white"><figure><div className="relative aspect-[4/3] bg-white"><Image src={item.image} alt={item.alt} fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-contain p-4" /></div>{item.caption ? <figcaption className="px-6 pt-4 text-xs text-neutral-500">{item.caption}</figcaption> : null}</figure><div className="p-6"><h3 className="text-xl font-semibold">{item.componentName}</h3><p className="mt-3 text-sm leading-7 text-neutral-600">{item.technicalDescription}</p></div></article>)}</div></div>
        </section>

        <section id="material-versatility" className={`${sectionClass} bg-white`}>
          <div className="mx-auto max-w-[1440px]"><Heading {...sections["material-versatility"]} /><div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{sections["material-versatility"].items.map((item) => <article key={item.id} className="border-t-2 border-[#80C900] bg-[#F5F6F7] p-6"><div className="flex items-start justify-between gap-4"><h3 className="text-xl font-semibold">{item.material}</h3>{item.verified ? <span className="text-xs font-semibold uppercase tracking-[.12em] text-[#5F9500]">Verified</span> : null}</div><p className="mt-4 leading-7 text-neutral-700">{item.capability}</p><p className="mt-3 text-sm leading-6 text-neutral-500">{item.limitations}</p></article>)}</div><p className="mt-7 border-l-2 border-[#80C900] pl-4 text-sm leading-7 text-neutral-600">{sections["material-versatility"].note}</p></div>
        </section>

        <section id="technical-specifications" className={`${sectionClass} bg-[#F5F6F7]`}>
          <div className="mx-auto max-w-[1440px]"><Heading {...sections["technical-specifications"]} />{sections["technical-specifications"].columns.length ? <div className="mt-10 overflow-x-auto border border-neutral-300 bg-white"><table aria-label={sections["technical-specifications"].title} className="min-w-full border-collapse text-left"><thead><tr>{sections["technical-specifications"].columns.map((column) => <th key={column.key} scope="col" className="border-b border-r border-neutral-300 bg-[#595E66] px-5 py-4 text-sm font-semibold text-white last:border-r-0">{column.label}{column.unit ? ` (${column.unit})` : ""}</th>)}</tr></thead><tbody>{sections["technical-specifications"].rows.map((row) => <tr key={row.id} className="odd:bg-white even:bg-neutral-50">{sections["technical-specifications"].columns.map((column, columnIndex) => columnIndex === 0 ? <th key={column.key} scope="row" className="border-r border-t border-neutral-300 px-5 py-4 text-sm font-semibold">{row.cells[column.key]}</th> : <td key={column.key} className="border-r border-t border-neutral-300 px-5 py-4 text-sm last:border-r-0">{row.cells[column.key]}</td>)}</tr>)}</tbody></table></div> : <p className="mt-10 border border-dashed border-neutral-300 bg-white p-8 text-neutral-600">Technical data is pending administrator verification.</p>}{sections["technical-specifications"].note ? <p className="mt-5 text-sm leading-7 text-neutral-500">{sections["technical-specifications"].note}</p> : null}</div>
        </section>

        <section id="optional-configurations" className={`${sectionClass} bg-white`}>
          <div className="mx-auto max-w-[1440px]"><Heading {...sections["optional-configurations"]} /><div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{sections["optional-configurations"].items.map((item) => <article key={item.id} className="overflow-hidden border border-neutral-200">{item.image ? <div className="relative aspect-[4/3] bg-[#F5F6F7]"><Image src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-contain p-4" /></div> : null}<div className="p-6"><div className="flex items-start justify-between gap-4"><h3 className="text-xl font-semibold">{item.title}</h3><span className="bg-[#F0F6E8] px-2 py-1 text-xs font-semibold uppercase text-[#5F9500]">{item.availability}</span></div><p className="mt-3 text-sm leading-7 text-neutral-600">{item.description}</p>{item.compatibleModels.length ? <p className="mt-4 text-xs text-neutral-500">Compatible: {item.compatibleModels.join(", ")}</p> : null}</div></article>)}</div></div>
        </section>

        <section id="industry-applications" className={`${sectionClass} bg-[#F5F6F7]`}>
          <div className="mx-auto max-w-[1440px]"><Heading {...sections["industry-applications"]} /><div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{sections["industry-applications"].items.map((item, index) => <Link key={item.id} href={item.href} className="group overflow-hidden bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80C900]">{item.image ? <div className="relative aspect-[4/3] bg-neutral-100"><Image src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover transition duration-300 group-hover:scale-[1.02]" /></div> : null}<article className="p-7"><span className="text-xs font-semibold text-[#5F9500]">{String(index + 1).padStart(2, "0")}</span><h3 className="mt-4 text-xl font-semibold">{item.title}</h3><p className="mt-3 text-sm leading-7 text-neutral-600">{item.description}</p><p className="mt-5 border-t pt-4 text-xs font-semibold uppercase tracking-[.1em] text-neutral-500">{item.productOrPart}</p></article></Link>)}</div></div>
        </section>

        <section id="request-a-quote" className={`${sectionClass} bg-[#11171D]`}>
          <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-start"><div><Heading {...sections["request-a-quote"]} light /><div className="mt-10 divide-y divide-white/15 border-y border-white/15">{sections["request-a-quote"].services.map((service) => <article key={service.id} className="grid grid-cols-[auto_1fr] gap-5 py-5"><span className="text-2xl font-semibold text-[#80C900]">{service.number}</span><div><h3 className="font-semibold text-white">{service.title}</h3><p className="mt-2 text-sm leading-6 text-white/60">{service.description}</p></div></article>)}</div></div><ProductDetailInquiry content={sections["request-a-quote"]} productName={content.hero.title} productId={content.productId} slug={content.slug} /></div>
        </section>
      </main>
    </div>
  );
}

