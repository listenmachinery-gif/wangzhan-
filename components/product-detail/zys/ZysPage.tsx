"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Maximize, Plus, ChevronDown } from "lucide-react";
import { isZyt, isZyst, zysArea, zysNumber, zystSharedSpecs, type LaserContent, type LaserModel } from "@/lib/product-detail/zys-content";
import { isZytModel, zytRange, zytTravel } from "@/lib/product-detail/zyt-schema";
import { ZytSpecifications, emptyZytTube, type ZytTube } from "./ZytSpecifications";
import type { TubeValues } from "@/lib/product-detail/zyst-schema";
import { ZystArchitecture } from "./ZystArchitecture";
import { ZysQuote, type ZysIntent } from "./ZysQuote";
import { ZysSpecifications } from "./ZysSpecifications";
import { Pick, ZysDisclosure, ZysGallery, ZysHeading, ZysImage, type Gallery } from "./ZysUi";
import "./zys.css";
import "./zyst.css";
import "./zyt.css";

const chapters = [
  ["product-details", "Engineering"],
  ["technical-specifications", "Specifications"],
  ["test-cut", "Cut samples"],
  ["optional-configurations", "Configuration"],
  ["industry-applications", "Applications"],
  ["faq", "FAQ"],
] as const;

const callouts = [
  { role: "gantry", label: "Aluminum gantry", line: "M154 119H319L457 257", mobile: "M124 94H191L252 271", x: 457, y: 257 },
  { role: "head", label: "Cutting head", line: "M1126 119H819L646 289", mobile: "M476 94H415L337 293", x: 646, y: 289 },
  { role: "guides", label: "Guides & gearing", line: "M154 449L316 289", mobile: "M124 523H167L191 292", x: 316, y: 289 },
  { role: "bed", label: "Machine bed", line: "M1126 449H840", mobile: "M476 523H440L412 358", x: 840, y: 449 },
];

const partForCallout = (content: LaserContent, role: string) => content.parts.findIndex((item) => item.callout === role);

const twoDigits = (n: number) => String(n).padStart(2, "0");

export function ZysPage({ content, productId, productName, email = "", requestedModel, preview }: {
  content: LaserContent;
  productId: string;
  productName: string;
  email?: string;
  requestedModel?: string;
  preview?: boolean;
}) {
  const zyst = isZyst(content) ? content : null;
  const zyt = isZyt(content) ? content : null;
  const [zytTube, setZytTube] = useState<ZytTube>(emptyZytTube);
  const [componentQuestion, setComponentQuestion] = useState("");
  const touchStart = useRef<number | null>(null);
  const [active, setActive] = useState(content.models.find(({ id }) => id === requestedModel)?.id ?? content.models[0].id);
  const model = content.models.find(({ id }) => id === active) ?? content.models[0];
  const [view, setView] = useState(0);
  const [light, setLight] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  const [chapter, setChapter] = useState<string>("");
  const [partIndex, setPartIndex] = useState(0);
  const [showParts, setShowParts] = useState(false);
  const [filter, setFilter] = useState("Featured");
  const [expanded, setExpanded] = useState<string[]>([]);
  const [application, setApplication] = useState(0);
  const [gallery, setGallery] = useState<Gallery | null>(null);
  const [size, setSize] = useState<[string, string]>(["", ""]);
  const [intent, setIntent] = useState<ZysIntent>("Machine quotation");
  const [chosen, setChosen] = useState<string[]>([]);
  const [samples, setSamples] = useState<LaserContent["samples"]>([]);
  const [tubeValue, setTubeValue] = useState<TubeValues>({ profile: "", size: "" });
  const tube = { value: tubeValue, change: setTubeValue };
  const [zystOptions, setZystOptions] = useState<Partial<Record<"laser" | "head", string>>>({});
  const picked = zyst || zyt ? Object.values(zystOptions).filter((value): value is string => !!value) : chosen;
  const clearChoices = () => { setChosen([]); setZystOptions({}); };
  const sampleGroup = (category: string) => category === "Round tube" || category === "Square tube" ? "tube" : "sheet";
  const tubeSpecs = zyst ? zystSharedSpecs(zyst.limits) : null;


  useEffect(() => {
    if (preview) return;
    const syncHash = () => {
      const section = window.location.hash.slice(1);
      setChapter(section);
      if (section === "core-advantages" || section === "explore") {
        setShowParts(true);
        requestAnimationFrame(() => document.getElementById("core-advantages")?.scrollIntoView());
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [preview]);


  const views = content.views.map((entry, index) => "views" in model && model.views?.[index]?.image ? model.views[index] : entry);
  const angle = views[view];
  const categories = zyst ? ["Featured", "Sheet parts", "Round tube", "Square tube", "Assemblies", "All samples"] : ["Featured", ...new Set(content.samples.map(({ category }) => category).filter(Boolean)), "All samples"];
  const visibleSamples = content.samples.filter((entry) => filter === "All samples" || (filter === "Featured" ? entry.featured : entry.category === filter));
  const machineGallery = () => setGallery({ images: views, index: view, type: "machine" });
  const selectModel = (id: LaserModel["id"]) => {
    setActive(id);
    if (preview) return;
    const url = new URL(window.location.href);
    url.searchParams.set("model", id);
    window.history.replaceState(null, "", url);
  };
  const choosePart = (index: number) => {
    setPartIndex(index);
    setShowParts(true);
    requestAnimationFrame(() => document.getElementById("core-advantages")?.scrollIntoView({ block: "nearest" }));
  };
  const quote = () => setIntent("Machine quotation");

  return <main className={zyt ? "zys-page zyst-page zyt-page" : zyst ? "zys-page zyst-page" : "zys-page"} data-preview={preview || undefined} onKeyDown={(e) => { if (showChapters && e.key === "Escape") setShowChapters(false); }}>
    <section id="overview" className="stage" data-angle={view} data-finish={light ? "light" : "dark"}>
      <div className="wrap theater">
        <nav aria-label="Breadcrumb" className="bread"><Link href="/products">Products</Link><span aria-hidden="true">›</span><Link href="/products/series/laser-cutting-machines">Laser cutting machines</Link><span aria-hidden="true">›</span><span aria-current="page">{content.series}</span></nav>
        <div className="heroCopy">
          <div className="series"><i />{content.series}</div>
          <h1><span className="modelTitle" aria-live="polite">{model.id}</span>{" "}<span className="heroName">{content.name}</span></h1>
          <p className="summaryLine">{isZytModel(model) ? <><span>Y-axis travel</span><i />{zytTravel(model)}</> : <><span>{zysArea(model)}</span><i />{isZyst(content) ? `${zysNumber.format(content.limits.laser_power_min_w / 1000)}–${zysNumber.format(content.limits.laser_power_max_w / 1000)} kW` : "power" in content ? `Up to ${zysNumber.format(Math.max(...content.power) / 1000)} kW` : ""}</>}</p>
          {isZytModel(model) ? <p className="tubeLine"><span><i />Round {zytRange(model.roundDiameterMm, true)}</span><span><i />Square {zytRange(model.squareSideMm)}</span></p> : tubeSpecs && <p className="tubeLine"><span><i />Round {tubeSpecs[0].value}</span><span><i />Square {tubeSpecs[1].value}</span></p>}
        </div>
        <div className="machine" onTouchStart={zyt ? (e) => { touchStart.current = e.touches[0].clientX; } : undefined} onTouchEnd={zyt ? (e) => {
          if (touchStart.current !== null && Math.abs(e.changedTouches[0].clientX - touchStart.current) > 35) setView((current) => 1 - current);
          touchStart.current = null;
        } : undefined}><button type="button" className="scene" aria-haspopup="dialog" aria-label="Enlarge machine image" onClick={machineGallery}
          onKeyDown={zyt ? (e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); setView((current) => 1 - current); } } : undefined}><ZysImage {...angle} eager className="activeAngle" /></button></div>
        <div className="actions">
          <a className="btn green" href="#request-a-quote" onClick={quote}>Request a quote <ArrowUpRight className="icon" /></a>
          <a className="btn ghost compareLink" href="#technical-specifications">Compare models <ArrowDown className="icon" /></a>
        </div>
        <div className="gallery">
          <div className="finish"><button type="button" aria-pressed={light} onClick={() => setLight(!light)}><span className="disk" />{light ? "Dark background" : "Light background"}</button></div>
          <div className="angles" role="group" aria-label="Machine views">{views.map((entry, index) => <button key={index} type="button" aria-label={`Show ${entry.title} view`} aria-pressed={view === index} onClick={() => setView(index)}><ZysImage image={entry.image} alt="" /></button>)}<span className="tagAngle">{angle.title}</span></div>
          <button type="button" className="expand circle" aria-label="View full screen" onClick={machineGallery}><Maximize className="icon" /></button>
        </div>
      </div>
      <div className="formats"><div className="wrap" role="group" aria-label={zyt ? "Select a ZYT model" : zyst ? "Select a ZYST model" : "Select a ZYS model"}>{content.models.map((entry) => <button key={entry.id} type="button" className="modelTab" aria-pressed={entry.id === model.id} onClick={() => selectModel(entry.id)}><span><b>{entry.id}</b><small>{isZytModel(entry) ? zytRange(entry.roundDiameterMm, true) : zysArea(entry)}</small></span><Pick /></button>)}</div></div>
    </section>

    <div className={`sticky ${showChapters ? "menuOpen" : ""}`}><div className="wrap row">
      <a className="mini" href="#overview">{model.id}</a>
      <button type="button" className="toggle" aria-expanded={showChapters} aria-controls="zys-chapters" onClick={() => setShowChapters(!showChapters)}>Sections <ChevronDown className="icon" /></button>
      <nav aria-label="Product sections" id="zys-chapters" className={showChapters ? "open" : ""}>{chapters.map(([id, label]) => <a href={`#${id}`} key={id} aria-current={chapter === id ? "location" : undefined} className={chapter === id ? "is" : ""} onClick={() => { setShowChapters(false); setChapter(id); }}>{label}</a>)}</nav>
      <a className="quick" href="#request-a-quote" onClick={quote}>Get a quote <ArrowUpRight className="icon" /></a>
    </div></div>

    <section className="wrap space" id="product-details">
      <ZysHeading index="01" copy={content.copy["product-details"]} />
      {zyt || zyst ? <ZystArchitecture content={zyt ?? zyst!} /> : <div className="diagram"><div className="diagWrap">
        <div className="diagramMid"><ZysImage {...views[0]} /></div>
        <svg className="leaders big" viewBox="0 0 1280 620" aria-hidden="true">
          {callouts.map(({ role, line, x, y }) => partForCallout(content, role) >= 0 && <g key={role}><path d={line} stroke="#87949d" strokeWidth="1.5" /><circle cx={x} cy={y} r="9" fill="#101315" stroke="#fff" strokeWidth="2" /><circle cx={x} cy={y} r="4" fill="#80C900" /></g>)}
        </svg>
        <svg className="leaders small" viewBox="0 0 600 590" preserveAspectRatio="none" aria-hidden="true">
          {callouts.map(({ role, mobile }) => partForCallout(content, role) >= 0 && <path key={role} d={mobile} stroke="#87949d" strokeWidth="2" />)}
        </svg>
        {callouts.map(({ role, label }, index) => {
          const slot = partForCallout(content, role);
          const entry = content.parts[slot];
          return entry && <button key={slot} className={`detail item${index}`} aria-expanded={showParts && partIndex === slot} type="button" onClick={() => choosePart(slot)}>
            <span className="roundPhoto"><ZysImage {...entry} /></span><span className="label"><em>{twoDigits(index + 1)}</em>{label}</span>
          </button>;
        })}
      </div></div>}
      <div className="openbar"><button type="button" className="reveal" aria-expanded={showParts} onClick={() => setShowParts(!showParts)}>{showParts ? "Hide components" : "Explore all components"}<Plus className="icon" /></button></div>
      <div id="core-advantages"><div id="explore" hidden={!showParts}>
        {content.parts.map((part, index) => <article className="engSlide" key={index} hidden={partIndex !== index}>
          <button className="engShot" type="button" aria-label={`Enlarge ${part.title}`} onClick={() => setGallery({ images: content.parts, index })}><ZysImage {...part} /><span className="circle"><Maximize className="icon" /></span></button>
          <div className="engCopy"><div className="counter"><b>{twoDigits(index + 1)}</b><i />{twoDigits(content.parts.length)}</div><h3>{part.title}</h3><p>{part.description}</p>
            {part.check && <div className="ask"><small>Before you order</small><b>{part.check}</b></div>}
            {zyt && <a className="textlink" href="#request-a-quote" onClick={() => setComponentQuestion(part.title)}>Ask about this component <ArrowUpRight className="icon" /></a>}
          </div>
        </article>)}
        <div className="filters zys-parts" role="group" aria-label="Machine components">{content.parts.map((entry, index) => <button key={index} type="button" aria-pressed={partIndex === index} onClick={() => setPartIndex(index)}>{zyt && <ZysImage {...entry} alt="" />}{entry.title}</button>)}</div>
      </div></div>
    </section>

    {isZyt(content) ? <ZytSpecifications content={content} model={isZytModel(model) ? model : content.models[0]} selectModel={selectModel} quote={quote} tube={zytTube} setTube={setZytTube} />
      : !isZytModel(model) && <ZysSpecifications content={content} model={model} selectModel={selectModel} size={size} setSize={setSize} quote={quote} tube={tube} />}

    <section className="wrap space" id="test-cut">
      <ZysHeading index="03" copy={content.copy["test-cut"]} />
      <div className="filterWrap"><div className="filters" role="group" aria-label="Cut sample categories">{categories.map((category) => <button key={category} type="button" aria-pressed={category === filter} onClick={() => setFilter(category)}>{category}</button>)}</div><span id="total">{twoDigits(visibleSamples.length)} / {twoDigits(content.samples.length)}</span></div>
      <div className="samples">{visibleSamples.map((entry, index) => <article key={entry.id}>
        <button type="button" className="specimen" aria-label={`Enlarge ${entry.title}`} onClick={() => setGallery({ images: visibleSamples, index, type: "sample" })}><ZysImage {...entry} /><span className="circle"><Maximize className="icon" /></span></button>
        <div className="samplecaption"><h3>{entry.title}</h3><span>{zyst || zyt ? entry.category : entry.id}</span></div>
      </article>)}</div>
      <div className="note"><p>Use these shapes as references. Confirm thickness, edge finish and tolerances on a test cut from your own drawing.</p><button type="button" className="textlink" onClick={() => setFilter(filter === "All samples" ? "Featured" : "All samples")}>{filter === "All samples" ? "View featured samples" : `View all ${content.samples.length} samples`} <Plus className="icon" /></button></div>
      <div className="materialgrid"><div><div className="tag">Cut quality</div><h3>What to check on a test cut</h3><p>Use your own drawing and material grade to evaluate the features that matter for your part.</p></div>
        <div id="material-versatility">{content.materials.map((entry, index) => <ZysDisclosure key={index} title={entry.title} open={index === 0 || undefined}><p>{entry.answer}</p></ZysDisclosure>)}</div>
      </div>
    </section>

    <section className="ash" id="optional-configurations"><div className="wrap space">
      <ZysHeading index="04" copy={content.copy["optional-configurations"]} />
      {(["laser", "head"] as const).map((kind) => {
        const entries = content.options.filter((entry) => entry.kind === kind);
        const show = expanded.includes(kind);
        return <div className="optGroup" key={kind} id={kind === "laser" ? "source" : "cutting-heads"}>
          <div className="row optTop"><h3>{kind === "laser" ? "Fiber laser sources" : "Laser cutting heads"}</h3>
            {entries.length > 3 && <button className="moreOptions" type="button" aria-expanded={show} onClick={() => setExpanded(show ? expanded.filter((value) => value !== kind) : [...expanded, kind])}>{show ? "Show fewer models" : `All ${entries.length} models`} <Plus className="icon" /></button>}
          </div>
          <div className="models">{(show ? entries : entries.slice(0, 3)).map((entry, index) => {
            const option = `${entry.brand} ${entry.title}`.trim();
            return <article key={index} className="option" data-category={kind}>
              <button type="button" className="optpic" aria-label={`Enlarge ${option}`} onClick={() => setGallery({ images: entries, index })}><ZysImage {...entry} /><span><Maximize className="icon" /></span></button>
              <div className="optline"><div><small>{entry.brand}</small><h3>{entry.title}</h3></div><button type="button" className="circle add" aria-label={`Ask about ${option}`} aria-pressed={picked.includes(option)} onClick={() => {
                if (zyst || zyt) {
                  setZystOptions({ ...zystOptions, [kind]: picked.includes(option) ? undefined : option });
                } else {
                  setChosen(chosen.includes(option) ? chosen.filter((value) => value !== option) : [...chosen, option]);
                }
              }}><Plus className="icon" /></button></div>
            </article>;
          })}</div>
        </div>;
      })}
      <div className="note optBottom"><p id="choices" aria-live="polite">{picked.length ? picked.join(" + ") : "Use + to add a model to your inquiry for a compatibility check."}</p><a className="textlink" href="#request-a-quote" onClick={() => setIntent("Configuration review")}>Check compatibility <ArrowUpRight className="icon" /></a></div>
    </div></section>

    <section className="wrap space" id="industry-applications">
      <ZysHeading index="05" copy={content.copy["industry-applications"]} />
      <div className="siteNav filters" role="group" aria-label="Choose an industry">{content.industries.map((entry, index) => <button key={index} type="button" aria-pressed={application === index} onClick={() => setApplication(index)}>{entry.tab || entry.title}</button>)}</div>
      <div className="applicationDeck">
        {content.industries.map((entry, index) => <article key={index} className={entry.image ? "siteSlide" : "siteSlide textOnly"} hidden={application !== index}>
          {entry.image && <div className="siteImg"><picture>{entry.mobileImage && <source media="(max-width:650px)" srcSet={entry.mobileImage} />}<ZysImage {...entry} /></picture></div>}
          <div className="siteDetails"><div><div className="tag">{twoDigits(index + 1)} / {twoDigits(content.industries.length)}</div><h3>{entry.title}</h3><p>{entry.description}</p></div><div className="typical"><small>{zyt ? "Tube parts" : zyst ? "Sheet parts" : "Typical blanks"}</small><b>{entry.typical}</b>{entry.tubeParts && <><small>{zyt ? "Cutting operations" : "Tube parts"}</small><b>{entry.tubeParts}</b></>}</div></div>
        </article>)}
        {content.industries.length > 1 && <div className="appArrows">
          <button type="button" className="circle" aria-label="Previous industry" onClick={() => setApplication((application + content.industries.length - 1) % content.industries.length)}><ArrowLeft className="icon" /></button>
          <button type="button" className="circle" aria-label="Next industry" onClick={() => setApplication((application + 1) % content.industries.length)}><ArrowRight className="icon" /></button>
        </div>}
      </div>
    </section>

    <section className="wrap" id="faq">
      <div><div className="tag">06 <i />{content.copy.faq.eyebrow}</div><h2>{content.copy.faq.title}</h2></div>
      <div className="questions">{content.faq.map((entry, index) => <ZysDisclosure key={index} id={index === 0 ? "compare" : undefined} title={entry.title} open={index === 0 || undefined}>
        <p>{entry.answer}{entry.href && entry.label && <> <a className="inline" href={entry.href}>{entry.label}</a>.</>}</p>
      </ZysDisclosure>)}</div>
    </section>

    <ZysQuote content={content} model={model} selectModel={selectModel} size={size} setSize={setSize} intent={intent} setIntent={setIntent} chosen={picked} samples={samples} clearSample={(id) => setSamples(id ? samples.filter((item) => item.id !== id) : [])} clearChoices={clearChoices} tube={tube} zytTube={zytTube} setZytTube={setZytTube} componentQuestion={componentQuestion} clearComponent={() => setComponentQuestion("")} productId={productId} productName={productName} email={email} preview={preview} />
    <ZysGallery gallery={gallery} setGallery={setGallery} onMachine={setView} onSample={(entry) => {
      const selection = content.samples.find((candidate) => candidate.id === entry.id);
      if (!selection) return;
      setSamples(zyst ? [...samples.filter((item) => sampleGroup(item.category) !== sampleGroup(selection.category)), selection] : [selection]);
      setIntent(zyst || zyt ? "Test cut review" : "Test cut request");
      setGallery(null);
      requestAnimationFrame(() => document.getElementById("request-a-quote")?.scrollIntoView({ behavior: "smooth" }));
      if (!preview) window.history.replaceState(null, "", "#request-a-quote");
    }} />
  </main>;
}
