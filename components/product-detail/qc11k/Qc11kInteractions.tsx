"use client";

import Image from "next/image";
import { ArrowDown, ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Columns2, Maximize, Plus, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { ProductDetailInquiry } from "@/components/product-detail/ProductDetailInquiry";
import type { ProductDetailPageContent } from "@/lib/product-detail/schema";
import {
  defaultComparison, dimensionText, formatNumber, modelKey, modelName, QC11K_SLUG,
  qc11kCsv, specHeaders, specValues, type Qc11kImage, type Qc11kStory,
} from "@/lib/product-detail/qc11k";

import { needsEngineeringReview, qc12yCsv, qc12yHeaders, qc12yValues, QC12Y_REVIEW, QC12Y_SLUG, type PremiumShearModel } from "@/lib/product-detail/qc12y";

import { energyComparisonPair, energyCsv, energySpecHeaders, energyValues, ENERGY_SHEAR_SLUG, isElectricModel, type EnergyShearModel } from "@/lib/product-detail/q11g-energy";

type Model = PremiumShearModel | EnergyShearModel;
type SectionCopy = { eyebrow: string; title: string; description: string };
type Editorial = {
  hero: ProductDetailPageContent["hero"];
  specs: SectionCopy & { note: string };
  engineering: SectionCopy;
  options: SectionCopy;
  applications: SectionCopy;
};

const sections = [
  ["technical-specifications", "Models"], ["product-details", "Engineering"], ["material-versatility", "Materials"],
  ["optional-configurations", "Options"], ["industry-applications", "Applications"], ["faq", "FAQ"],
];

function Thumbnail({ item, cover = false }: { item: Qc11kImage; cover?: boolean }) {
  const small = item.src.startsWith("/api/media/") ? `${item.src}?variant=thumbnail` : item.src;
  return <Image unoptimized src={small} alt={item.alt} fill sizes="(min-width: 1024px) 300px, (min-width: 761px) 33vw, 50vw" className={cover ? "qc-cover" : ""} />;
}

export function Qc11kImageView({ item, priority, cover = false }: { item: Qc11kImage; priority?: boolean; cover?: boolean }) {
  const cms = item.src.startsWith("/api/media/");
  return <picture>
    {cms ? <source media="(max-width: 760px), (max-resolution: 1dppx) and (max-width: 1920px)" srcSet={`${item.src}?variant=thumbnail`} /> : null}
    <Image unoptimized={cms} src={item.src} alt={item.alt} fill sizes="(min-width: 1024px) 55vw, 100vw"
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} className={cover ? "qc-cover" : ""} />
  </picture>;
}

function Dialog({ children, label, variant, onClose }: { children: ReactNode; label: string; variant: "comparison" | "image"; onClose(): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={ref} aria-label={label} className={`qc-dialog qc-${variant}-dialog`}
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => {
      if (event.target !== event.currentTarget) return;
      const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) onClose();
    }}>
    <button type="button" className="qc-round qc-dialog-close" autoFocus aria-label="Close" onClick={onClose}><X size={22} /></button>
    {children}
  </dialog>;
}

function ComparisonTable({ a, b, headers = specHeaders }: { a: string[]; b: string[]; headers?: string[] }) {
  return <table className="qc-comparison-table" aria-label="Selected model specifications">
    <thead><tr><th scope="col">{headers[0]}</th><th scope="col">{a[0]}</th><th scope="col">{b[0]}</th></tr></thead>
    <tbody>{headers.slice(1).map((field, index) => !a[index + 1] && !b[index + 1] ? null : <tr key={field} className={a[index + 1] !== b[index + 1] ? "qc-diff" : undefined}><th scope="row">{field}</th><td>{a[index + 1]}</td><td>{b[index + 1]}</td></tr>)}</tbody>
  </table>;
}

function Heading({ number, label, title, description }: { number: string; label: string; title: string; description?: string }) {
  return <div className="qc-head">
    <div><p className="qc-overline"><span>{number}</span>{label}</p><h2>{title}</h2></div>
    {description ? <p>{description}</p> : null}
  </div>;
}

function Pager({ label, current, count, change }: { label: string; current: number; count: number; change(index: number): void }) {
  return <div className="qc-pager"><button type="button" className="qc-round" aria-label={`Previous ${label}`} onClick={() => change((current + count - 1) % count)}><ArrowLeft size={18} /></button>
    <span aria-live="polite">{String(current + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
    <button type="button" className="qc-round" aria-label={`Next ${label}`} onClick={() => change((current + 1) % count)}><ArrowRight size={18} /></button></div>;
}

type CmsQuote = ProductDetailPageContent["sections"]["request-a-quote"];
type Size = { thickness: number; length: number };

export function Qc11kInteractions({ children, modelTable, materials, faq, engineering, options, views, applications, models, quote, productId, productName, email, editorial, swingBeam = false, electric = false }: {
  children: ReactNode; modelTable: ReactNode; materials: ReactNode; faq: ReactNode; engineering: Qc11kStory[]; options: Qc11kStory[];
  views: Qc11kImage[]; applications: Qc11kStory[]; models: Model[]; quote: CmsQuote; productId: string; productName: string; email: string; editorial: Editorial; swingBeam?: boolean; electric?: boolean;
}) {
  const initial = models.find(({ key }) => key === (electric ? "4x2500" : swingBeam ? "6x3200" : "12x4000")) ?? models[0];
  const [size, setSize] = useState<Size>({ thickness: initial?.thickness ?? 0, length: initial?.length ?? 0 });
  const [quoted, setQuoted] = useState<Model | null>(null);
  const [requestedSize, setRequestedSize] = useState<Size>();
  const [chosen, setChosen] = useState<string[]>([]);
  const [angle, setAngle] = useState(0);
  const [part, setPart] = useState(0);
  const [application, setApplication] = useState(0);
  const [zoom, setZoom] = useState<Qc11kImage | Qc11kStory | null>(null);
  const [comparison, setComparison] = useState<[string, string] | null>(null);
  const [active, setActive] = useState(sections[0][0]);
  const [quickActions, setQuickActions] = useState(false);
  const toc = useRef<HTMLDetailsElement>(null);
  const lookup = new Map(models.map((model) => [model.key, model]));
  const selected = lookup.get(modelKey(size.thickness, size.length));
  const thicknesses = [...new Set(models.map((model) => model.thickness))];
  const lengths = [...new Set(models.map((model) => model.length))].sort((a, b) => a - b);
  const longest = models.reduce<Model | undefined>((best, row) => !best || row.length > best.length || (row.length === best.length && row.thickness > best.thickness) ? row : best, undefined);
  const thickest = models.reduce<Model | undefined>((best, row) => !best || row.thickness > best.thickness || (row.thickness === best.thickness && row.length > best.length) ? row : best, undefined);
  const optionTitles = options.filter((option) => chosen.includes(option.key)).map((option) => option.title);
  const alternativeBackgauges = electric && chosen.includes("manual-backgauge") && chosen.includes("backgauge-servo");
  const backgaugeNote = "Review the manual and servo backgauges as alternative configurations.";
  const activePart = engineering[part], activeApplication = applications[application];

  useEffect(() => {
    const ids = sections.map(([id]) => id);
    const sync = () => {
      const activeSection = ids.findLast((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 160);
      setActive(activeSection ?? ids[0]);
      const action = document.getElementById("qc-hero-actions")?.getBoundingClientRect();
      const quote = document.getElementById("request-a-quote")?.getBoundingClientRect();
      setQuickActions(Boolean(action && quote && action.bottom <= 73 && quote.top > window.innerHeight));
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => { window.removeEventListener("scroll", sync); window.removeEventListener("resize", sync); };
  }, []);

  function chooseForQuote(model?: Model) {
    setQuoted(model ?? null);
    setRequestedSize(model ? undefined : size);
    if (model) setSize(model);
  }

  function toggleOption(key: string) {
    setChosen((current) => current.includes(key) ? current.filter((value) => value !== key) : [...current, key]);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([electric ? energyCsv(models.filter(isElectricModel)) : swingBeam ? qc12yCsv(models.filter((row) => "strokeRate" in row)) : qc11kCsv(models.filter((row) => "stroke" in row))], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `ZYRON-${family}-specifications.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const family = electric ? "Q11G" : swingBeam ? "QC12Y" : "QC11K";
  const slug = electric ? ENERGY_SHEAR_SLUG : swingBeam ? QC12Y_SLUG : QC11K_SLUG;
  const { hero, specs } = editorial;
  const title = hero.title;
  const prefix = electric ? "Energy-Saving " : "Hydraulic ";
  const cutLabel = electric ? "Cutting width" : "Cutting length";
  const comparisonHeaders = electric ? energySpecHeaders : swingBeam ? qc12yHeaders : specHeaders;
  const modelDetails = (model: PremiumShearModel) => [
    "strokeRate" in model ? [electric ? "Backgauge travel" : "Backgauge range", `${model.gaugeRange} mm`] : ["Backgauge stroke", `${formatNumber(model.stroke)} mm`],
    ["strokeRate" in model ? "Cutting angle" : "Rake angle", model.angle],
    ...("strokeRate" in model ? [["Stroke rate", `${model.strokeRate} strokes/min`]] : []),
    ["Motor power", `${model.power} kW`], ["L × W × H (mm)", dimensionText(model)],
  ];
  const comparisonRows = comparison ? comparison.map((key) => lookup.get(key)!) : null;
  const [a, b] = comparisonRows?.map((model) => isElectricModel(model) ? energyValues(model) : "strokeRate" in model ? qc12yValues(model) : specValues(model)) ?? [];
  const navLinks = (mobile?: boolean) => sections.map(([id, label]) => <a key={id} aria-current={id === active ? "location" : undefined} href={`#${id}`}
    onClick={mobile ? () => { if (toc.current) toc.current.open = false; } : undefined}>{label}</a>);

  return <>
    <header id="overview" className="qc-stage">
      <div className="qc-wrap">
        {children}
        <div className="qc-hero">
          <div className="qc-hero-copy"><p className="qc-overline">{hero.eyebrow}</p>
            <h1>{title.startsWith(prefix) ? <>{prefix.trim()}<br className="qc-hero-break" /> {title.slice(prefix.length)}</> : title}</h1>
            {hero.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
          <figure className="qc-hero-figure">
            <button type="button" className="qc-picture-button qc-machine" onClick={() => setZoom(views[angle])} aria-label="Enlarge machine image">
              <Qc11kImageView item={views[angle]} priority={angle === 0} />
            </button>
            <figcaption><Pager label="view" count={views.length} current={angle} change={setAngle} /><button type="button" className="qc-round" aria-label="Open machine image full size" onClick={() => setZoom(views[angle])}><Maximize size={18} /></button></figcaption>
          </figure>
          <div id="qc-hero-actions" className="qc-hero-actions">
            <a className="qc-btn qc-primary" href={hero.primaryCta.href}>{hero.primaryCta.label} <ArrowDown size={18} /></a>
            <a className="qc-btn qc-outline" href={hero.secondaryCta.href}>{hero.secondaryCta.label} <ArrowUpRight size={18} /></a>
          </div>
        </div>
        <div className="qc-figures">
          <div><small>Listed models</small><strong>{models.length}</strong></div>
          {([{ model: longest, label: electric ? "Wide sheet model" : "Longest listed cut" }, { model: thickest, label: electric ? "Thick sheet model" : "Thickest listed plate" }]).map(({ model, label }) => {
            if (!model) return null;
            return <a key={label} href="#technical-specifications" onClick={() => setSize(model)}><small>{label}</small>
              <strong>{model.thickness} <em>mm</em> × {formatNumber(model.length)} <em>mm</em></strong><ArrowUpRight size={19} /></a>;
          })}
          <p>{hero.tagline}</p>
        </div>
      </div>
    </header>

    <nav aria-label={`${family} product sections`} className="qc-subnav">
      <div className="qc-wrap">
        <a href="#overview" className="qc-subnav-name">{family}</a>
        <div className="qc-navlinks">{navLinks()}</div>
        <details ref={toc} className="qc-mobile-toc" onKeyDown={(event) => { if (event.key === "Escape" && toc.current) { toc.current.open = false; toc.current.querySelector("summary")?.focus(); } }}>
          <summary>Sections</summary><div>{navLinks(true)}</div>
        </details>
        <a href="#request-a-quote" className="qc-inline">Request a quote <ArrowUpRight size={17} /></a>
      </div>
    </nav>

    <main>
      <section id="technical-specifications" className="qc-wrap qc-zone">
        <Heading number="01" label={specs.eyebrow} title={specs.title} description={specs.description} />
        {models.length ? <>
          <div className="qc-finder">
            <div className="qc-matrix">
              <div className="qc-axis"><span>{swingBeam || electric ? "Sheet" : "Plate"} thickness ↓</span><span>{cutLabel} →</span></div>
              <table aria-label={`${family} model selector`}>
                <thead><tr><th scope="col">mm</th>{lengths.map((length) => <th scope="col" key={length} className={length === size.length ? "qc-axis-active" : ""}>{formatNumber(length)}</th>)}</tr></thead>
                <tbody>{thicknesses.map((thickness) => <tr key={thickness}>
                  <th scope="row" className={thickness === size.thickness ? "qc-axis-active" : ""}>{thickness}</th>
                  {lengths.map((length) => {
                    const row = lookup.get(modelKey(thickness, length));
                    return <td key={length}>{row ? <button type="button" aria-label={`${modelName(row)} mm${needsEngineeringReview(row) ? " · Engineering review" : ""}`} aria-pressed={row.key === selected?.key} onClick={() => setSize(row)}><span /></button> : <span aria-label="No listed model">–</span>}</td>;
                  })}
                </tr>)}</tbody>
              </table>
              <p className="qc-legend"><span>● &nbsp; Listed model</span><span>▣ &nbsp; Selected</span><span>– &nbsp; No listed model</span></p>
              {electric && specs.note ? <div className="qc-reading-note"><strong>How to read the table</strong><p>{specs.note}</p></div> : null}
            </div>
            <div className="qc-mobile-selects">
              <label>Listed thickness<select value={size.thickness} onChange={(event) => setSize({ ...size, thickness: Number(event.target.value) })}>{thicknesses.map((value) => <option key={value} value={value}>{value} mm</option>)}</select></label>
              <label>{cutLabel}<select value={size.length} onChange={(event) => setSize({ ...size, length: Number(event.target.value) })}>{lengths.map((value) => <option key={value} value={value}>{formatNumber(value)} mm</option>)}</select></label>
            </div>
            <div className="qc-spec-panel">
              <div aria-live="polite">
                <p className="qc-overline">{family}</p>
                <h3>{selected ? <>{modelName(selected)} <em>mm</em></> : "Review required"}</h3>
                {selected ? <dl>{modelDetails(selected).map(([label, value]) =>
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
                  : <p>No listed model pairs these dimensions. Include your plate grade and required cut length for a capacity check.</p>}
                {selected && needsEngineeringReview(selected) ? <p className="qc-review-note"><strong>{QC12Y_REVIEW}.</strong> Cuts over 6,000 mm require engineering confirmation.</p> : null}
              </div>
              <div className="qc-spec-actions"><a className="qc-btn qc-dark" href="#request-a-quote" onClick={() => chooseForQuote(selected)}>{selected ? "Quote this model" : "Ask for a review"} <ArrowUpRight size={17} /></a>
                {selected && models.length > 1 ? <button type="button" className="qc-inline" onClick={() => setComparison((isElectricModel(selected) ? energyComparisonPair(models.filter(isElectricModel), selected) : null) ?? (swingBeam && selected.key === "6x3200" && lookup.has("8x3200") ? ["6x3200", "8x3200"] : defaultComparison(models, selected)))}><Columns2 size={16} /> Compare</button> : null}</div>
            </div>
          </div>
          <button type="button" className="qc-inline qc-download" onClick={download}><ArrowDownToLine size={17} /> Download specs (.csv)</button>
          {modelTable}
        </> : <p>Contact ZYRON to confirm listed models and specifications.</p>}
      </section>

      <section id="product-details" className="qc-cool">
        <div id="core-advantages" className="qc-wrap qc-zone">
          <Heading number="02" label={editorial.engineering.eyebrow} title={editorial.engineering.title} description={editorial.engineering.description} />
          {activePart ? <div className="qc-engineering">
            <button type="button" className="qc-picture-button qc-part-image" aria-label={`Enlarge ${activePart.title.split(" · ")[0]}`} onClick={() => setZoom(activePart)}>
              <Qc11kImageView item={activePart} cover /><span className="qc-round"><Maximize size={18} /></span>
            </button>
            <div>
              {engineering.map((item, index) => {
                const [label, title] = item.title.split(" · ");
                return <article key={item.key} hidden={part !== index}><p className="qc-overline">{String(index + 1).padStart(2, "0")} / {String(engineering.length).padStart(2, "0")} · {label}</p><h3>{title ?? label}</h3><p>{item.description}</p></article>;
              })}
              <Pager label="component" count={engineering.length} current={part} change={setPart} />
            </div>
          </div> : null}
          <div className="qc-rail" aria-label="Machine components">
            {engineering.map((item, index) => <button key={item.key} type="button" aria-pressed={index === part} onClick={() => setPart(index)}>
              <span className="qc-thumb"><Thumbnail item={item} cover /></span>{item.title.split(" · ")[0]}
            </button>)}
          </div>
        </div>
      </section>

      {materials}

      <section id="optional-configurations" className="qc-cool"><div className="qc-wrap qc-zone">
        <Heading number="04" label={editorial.options.eyebrow} title={editorial.options.title} description={editorial.options.description} />
        <div className="qc-options">{options.map((item) => {
          const added = chosen.includes(item.key);
          return <article key={item.key}><button type="button" className="qc-picture-button qc-option-image" aria-label={`View ${item.title}`} onClick={() => setZoom(item)}>
            <Qc11kImageView item={item} cover /><span className="qc-round"><Maximize size={17} /></span></button>
            <div className="qc-option-title"><h3>{item.title}</h3><button type="button" className="qc-round" aria-pressed={added} aria-label={`${added ? "Remove" : "Add"} ${item.title}`} onClick={() => toggleOption(item.key)}>{added ? <X size={18} /> : <Plus size={18} />}</button></div>
            <p>{item.description}</p></article>;
        })}</div>
        <div className="qc-options-foot"><span aria-live="polite">{chosen.length ? `${chosen.length} ${chosen.length === 1 ? "option" : "options"} included for review` : "Choose options with the + button"}</span><a href="#request-a-quote" className="qc-inline">Review your inquiry <ArrowRight size={18} /></a></div>
      </div></section>

      <section id="industry-applications" className="qc-cases" aria-label={editorial.applications.title}>
        {activeApplication ? <div className="qc-case-image"><Qc11kImageView item={activeApplication} cover /></div> : null}
        <div className="qc-wrap qc-zone">
          <p className="qc-overline"><span>05</span>{editorial.applications.eyebrow}</p>
          {applications.map((item, index) => <article key={item.key} hidden={application !== index}><h2>{item.title}</h2><p>{item.description}</p></article>)}
          {editorial.applications.description ? <p>{editorial.applications.description}</p> : null}
          {activeApplication ? <Pager label="application" count={applications.length} current={application} change={setApplication} /> : null}
          <div className="qc-case-rail">
            {applications.map((item, index) => <button key={item.key} type="button" aria-pressed={index === application} onClick={() => setApplication(index)}><span>{String(index + 1).padStart(2, "0")}</span>{item.title}</button>)}
          </div>
        </div>
      </section>

      {faq}

      <section id="request-a-quote" className="qc-quote">
        <div className="qc-wrap qc-zone qc-quote-grid">
          <div><p className="qc-overline">{quote.eyebrow}</p><h2>{quote.title}</h2>
            <p>{quote.description}</p>
            {email ? <a href={`mailto:${email}`} className="qc-inline">{email} <ArrowUpRight size={17} /></a> : null}
            <div className="qc-quote-summary"><p>Model for review</p><h3 aria-live="polite">{quoted ? `${family} ${modelName(quoted)} mm${needsEngineeringReview(quoted) ? " · Engineering review" : ""}` : requestedSize ? `${requestedSize.thickness} mm × ${formatNumber(requestedSize.length)} mm · Review requested` : "Help me choose"}</h3>
              <div className="qc-summary-actions"><a href="#technical-specifications" className="qc-inline">Change model <ArrowUp size={16} /></a>
                {quoted || requestedSize ? <button type="button" className="qc-inline" onClick={() => { setQuoted(null); setRequestedSize(undefined); }}>Clear selection</button> : null}</div>
              {optionTitles.length ? <ul>{options.filter((item) => chosen.includes(item.key)).map((item) => <li key={item.key}>{item.title}
                <button type="button" className="qc-round" aria-label={`Remove ${item.title} from inquiry`} onClick={() => toggleOption(item.key)}><X size={16} /></button></li>)}</ul> : null}
              {alternativeBackgauges ? <p>{backgaugeNote}</p> : null}
            </div>
          </div>
          <ProductDetailInquiry content={quote} productId={productId} productName={productName} slug={slug}
            qc11k={{ model: quoted ? modelName(quoted) : null, requestedSize, options: optionTitles, family, alternativeBackgauges, engineeringReview: swingBeam && Boolean(quoted && needsEngineeringReview(quoted) || requestedSize && requestedSize.length > 6000) }} />
        </div>
      </section>
    </main>

    {quickActions ? <div className="qc-quick-actions"><a className="qc-btn" href="#technical-specifications">Find your model</a><a className="qc-btn qc-primary" href="#request-a-quote">Request a quote</a></div> : null}

    {zoom ? <Dialog variant="image" label={zoom.alt} onClose={() => setZoom(null)}>
      <div className="qc-zoom-frame"><Image unoptimized src={zoom.src} alt={zoom.alt} fill sizes="90vw" /></div>
      {"title" in zoom ? <div className="qc-zoom-copy"><h3>{zoom.title}</h3><p>{zoom.description}</p>
        {options.some(({ key }) => key === zoom.key) ? <button type="button" className="qc-btn qc-dark" onClick={() => toggleOption(zoom.key)}>{chosen.includes(zoom.key) ? "Remove from inquiry" : "Add to inquiry"}</button> : null}</div> : null}
    </Dialog> : null}

    {comparison && comparisonRows && a && b ? <Dialog variant="comparison" label={`Compare ${family} models`} onClose={() => setComparison(null)}>
      <p className="qc-overline">{family} · Technical data</p><h2>Compare models</h2>
      <div className="qc-select-pair">{comparison.map((key, index) => <label key={index}>Model {index === 0 ? "A" : "B"}
        <select value={key} onChange={(event) => setComparison(index === 0 ? [event.target.value, comparison[1]] : [comparison[0], event.target.value])}>
          {models.map((model) => <option key={model.key} value={model.key} disabled={model.key === comparison[1 - index]}>{modelName(model)}</option>)}
        </select></label>)}</div>
      <ComparisonTable a={a} b={b} headers={comparisonHeaders} />
      <div className="qc-compare-actions">{comparisonRows.map((model, index) => <a href="#request-a-quote" className="qc-btn qc-dark" key={model.key} onClick={() => { setComparison(null); chooseForQuote(model); }}>Quote model {index === 0 ? "A" : "B"}</a>)}</div>
      <p className="qc-compare-note">{electric ? "Confirm capacity for the sheet grade. Motor power is a nameplate rating. Measure consumption over a complete batch to compare energy use." : swingBeam ? "Confirm capacity for your material grade and tensile strength. Allow time for loading and discharge when estimating output." : "Compare thickness and length within one column. Final capacity depends on the grade and tensile strength of your plate."}</p>
      <div className="qc-print-foot"><small>ZYRON Heavy Industry · {email}</small>
        <button type="button" className="qc-inline" onClick={() => window.print()}><ArrowDownToLine size={17} /> Print / Save PDF</button></div>
    </Dialog> : null}
    {comparison && a && b ? createPortal(
      <div className="qc11k qc-print-sheet">
        <p className="qc-overline">ZYRON Heavy Industry · {family} Series</p>
        <h2>{title}</h2>
        <p>Technical comparison · {a[0]} mm and {b[0]} mm</p>
        {swingBeam || electric ? <div className="qc-print-machine"><Qc11kImageView item={views[0]} /></div> : null}
        <ComparisonTable a={a} b={b} headers={comparisonHeaders} />
        <h3>Planning your installation</h3>
        <p>Confirm material grade, tensile strength and the listed thickness and cutting length together. Allow room for sheet feeding, discharge and service access. Confirm final dimensions and configuration with ZYRON.</p>
        <p>{email} · www.zyroncnc.com/products/{slug}</p>
      </div>, document.body,
    ) : null}
  </>;
}
