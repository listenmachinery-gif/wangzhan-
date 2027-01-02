"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Columns2, Maximize, Plus, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import { ProductDetailInquiry } from "@/components/product-detail/ProductDetailInquiry";
import { qc11kHeaders } from "@/lib/product-detail/qc11k-ui";
import type { ProductDetailPageContent } from "@/lib/product-detail/schema";
import {
  defaultComparison, dimensionText, findShearFit, formatNumber, modelKey, modelName, parseShearDimension, QC11K_SLUG,
  qc11kCsv, specificationCsv, specHeaders, specValues, type Qc11kImage, type Qc11kStory,
} from "@/lib/product-detail/qc11k";

import { needsEngineeringReview, qc12yCsv, qc12yHeaders, qc12yValues, QC12Y_REVIEW, QC12Y_SLUG, type PremiumShearModel } from "@/lib/product-detail/qc12y";

import { energyComparisonPair, energyCsv, energySpecHeaders, energyValues, ENERGY_SHEAR_SLUG, isElectricModel, type EnergyShearModel } from "@/lib/product-detail/q11g-energy";

type BrakeSelectorModel = (WE67KModel | WorktableBrakeModel) & { thickness: number; length: number };
type Model = RangedFolderModel | DwsModel | HwsModel | PremiumShearModel | EnergyShearModel | FootShearModel | BrakeSelectorModel;
type ApplicationStory = Qc11kStory & { href?: string; linkLabel?: string; shortTitle?: string };

function isBrakeModel(model: Model): model is BrakeSelectorModel {
  return isWE67KModel(model) || isWorktableBrakeModel(model);
}

function displayModelName(model: Model) {
  return isRangedFolderModel(model) || isDwsModel(model) || isHwsModel(model) || isBrakeModel(model) ? model.name : modelName(model);
}
type SectionCopy = { eyebrow: string; title: string; description: string };
type Editorial = {
  ui?: ProductDetailPageContent["qc11kUi"];
  hero: ProductDetailPageContent["hero"];
  specs: SectionCopy & { note: string };
  engineering: SectionCopy;
  options: SectionCopy;
  applications: SectionCopy;
};

import { smallBackgaugeKeys, smallComparisonPair } from "@/lib/product-detail/q11g-small";
import { SMALL_ELECTRIC_PRODUCT_DATA_SLUG, productPublicPath } from "@/lib/products/public-product-url";

import { FOOT_SHEAR_SLUG, footCsv, footHeaders, footValues, isFootModel, type FootShearModel, type WorkshopSpace } from "@/lib/product-detail/q11-foot";
import { FootWorkshopFit } from "./FootWorkshopFit";

import { bendingGuide, findBrakeFit, isWE67KModel, WE67K_SLUG, we67kCsv, we67kHeaders, we67kSummary, we67kValues, type WE67KModel } from "@/lib/product-detail/we67k";

import { WC67K_SLUG, WC67K_NAME, WC67Y_SLUG, WC67Y_NAME, WC67Y_REVIEW, WORKTABLE_DEFAULT_MODEL, WORKTABLE_COMPARE_MODEL, WC67K_REVIEW, isWorktableBrakeModel, parseBendDimension, worktableComparisonHeaders, worktableCsv, worktableSummary, worktableValues, type WorktableBrakeModel } from "@/lib/product-detail/worktable-brake-specs";

import { WS_NAME, WS_SLUG } from "@/lib/product-detail/ws-specs";
import { QWS_NAME, QWS_SLUG, findRangedFolderFit, isRangedFolderModel, qwsComparisonHeaders, rangedFolderComparisonValues, rangedFolderFits, rangedFolderOverallLength, formatFolderThickness, rangedFolderSummary, type RangedFolderModel } from "@/lib/product-detail/qws-specs";
import { DWS_NAME, DWS_SLUG, dwsComparisonHeaders, dwsComparisonValues, dwsCsv, dwsSummary, findDwsFit, isDwsModel, type DwsModel } from "@/lib/product-detail/dws-specs";
import { HWS_NAME, HWS_SLUG, findHwsFit, hwsComparisonHeaders, hwsCsv, hwsSummary, hwsValues, isHwsModel, type HwsModel } from "@/lib/product-detail/hws-specs";

const sections = [
  ["technical-specifications", "Models"], ["product-details", "Engineering"], ["material-versatility", "Materials"],
  ["optional-configurations", "Options"], ["industry-applications", "Applications"], ["faq", "FAQ"],
];

function Thumbnail({ item, cover = false }: { item: Qc11kImage; cover?: boolean }) {
  const small = item.thumbnailSrc ?? (item.src.startsWith("/api/media/") ? `${item.src}?variant=thumbnail` : item.src);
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

export function Qc11kZoomableImage({ item, cover, title, description }: { item: Qc11kImage; cover?: boolean; title?: string; description?: string }) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" className="qc-picture-button qc-workpiece-zoom" aria-label={`Enlarge ${title ?? item.alt}`} onClick={() => setOpen(true)}>
      <Qc11kImageView item={item} cover={cover} />
      {title ? <span className="qc-hws-zoom-icon"><Maximize size={15} /></span> : null}
    </button>
    {open ? <Dialog variant="image" label={title ?? item.alt} onClose={() => setOpen(false)}>
      <div className="qc-zoom-frame"><Image unoptimized src={item.src} alt={item.alt} fill sizes="90vw" /></div>
      {title ? <div className="qc-zoom-copy"><h3>{title}</h3>{description ? <p>{description}</p> : null}</div> : null}
    </Dialog> : null}
  </>;
}

function ComparisonTable({ a, b, headers = specHeaders }: { a: string[]; b: string[]; headers?: string[] }) {
  return <table className="qc-comparison-table" aria-label="Selected model specifications">
    <thead><tr><th scope="col">{headers[0]}</th><th scope="col">{a[0]}</th><th scope="col">{b[0]}</th></tr></thead>
    <tbody>{headers.slice(1).map((field, index) => !a[index + 1] && !b[index + 1] ? null : <tr key={index} className={a[index + 1] !== b[index + 1] ? "qc-diff" : undefined}><th scope="row">{field}</th><td>{a[index + 1]}</td><td>{b[index + 1]}</td></tr>)}</tbody>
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

function needsModelReview(model: Model) {
  return !isRangedFolderModel(model) && !isDwsModel(model) && !isHwsModel(model) && !isFootModel(model) && !isBrakeModel(model) && needsEngineeringReview(model);
}

export function Qc11kInteractions({ children, modelTable, materials, faq, advantages, engineering, options, views, applications, models, quote, productId, productName, email, editorial, swingBeam = false, electric = false, small = false, foot = false, brake = false, torsion = false, nc = false, hws = false, dws = false, qws = false, ws = false, rawCsvHeaders, workshop }: {
  children: ReactNode; modelTable: ReactNode; materials: ReactNode; faq: ReactNode; advantages?: ReactNode; engineering: Qc11kStory[]; options: Qc11kStory[];
  views: Qc11kImage[]; applications: ApplicationStory[]; models: Model[]; quote: CmsQuote; productId: string; productName: string; email: string; editorial: Editorial; swingBeam?: boolean; electric?: boolean; small?: boolean; foot?: boolean; brake?: boolean; torsion?: boolean; nc?: boolean; hws?: boolean; dws?: boolean; qws?: boolean; ws?: boolean; rawCsvHeaders?: string[]; workshop?: ProductDetailPageContent["sections"]["workshop-fit"];
}) {
  const ui = editorial.ui;
  const worktableBrake = torsion || nc;
  const rangeFolder = qws || ws;
  const folder = hws || dws || rangeFolder;
  const keepsRequest = worktableBrake || folder;
  const navLabels: Record<string, string> | undefined = ui && {
    "technical-specifications": ui.navModels,
    "product-details": ui.navEngineering,
    "material-versatility": ui.navMaterials,
    "optional-configurations": ui.navOptions,
    "industry-applications": ui.navApplications,
    faq: ui.navFaq,
  };
  const navigation = folder ? sections.map(([id, label]) => id === "material-versatility" ? [id, (dws || rangeFolder) ? "Folded parts" : "Profiles"] : id === "optional-configurations" ? ["drawing-review", "Drawing review"] : [id, label]) : brake ? sections.map(([id, label]) => [id, id === "material-versatility" ? "Workpieces" : label]) : foot ? sections.map(([id, label]) => id === "optional-configurations" ? ["workshop-fit", "Workshop fit"] : [id, label]) : sections;
  const hasSheetFit = small || foot || brake || folder;
  const initial = (brake ? models.find((model) => isBrakeModel(model) && model.name === (worktableBrake ? WORKTABLE_DEFAULT_MODEL : "135T3200"))
    : models.find(({ key }) => key === (dws || rangeFolder ? "1.5x2000" : hws ? "2x2000" : foot ? "1x1300" : small ? "2x1600" : electric ? "4x2500" : swingBeam ? "6x3200" : "12x4000"))) ?? models[0];
  const [size, setSize] = useState<Size>({ thickness: initial?.thickness ?? 0, length: initial?.length ?? 0 });
  const [sheet, setSheet] = useState({ thickness: "", width: "" });
  const [fit, setFit] = useState<{ size: Size; model: Model | null }>();
  const [workshopSpace, setWorkshopSpace] = useState<WorkshopSpace>();
  const [explicitPick, setExplicitPick] = useState(false);
  const [invalidField, setInvalidField] = useState<"thickness" | "width">();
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
  const ratedModel = lookup.get(modelKey(size.thickness, size.length));
  const selected = fit && !fit.model ? undefined : ratedModel;
  const thicknesses = [...new Set(models.map((model) => model.thickness))].sort((a, b) => a - b);
  const lengths = [...new Set(models.map((model) => model.length))].sort((a, b) => a - b);
  const rangeModels = models.filter(isRangedFolderModel);
  const minimumThickness = rangeModels.length ? Math.min(...rangeModels.map((model) => model.minimumThickness)) : 0;
  const rangeThicknessText = (value: number) => formatFolderThickness(
    Math.min(...rangeModels.filter((model) => model.thickness === value).map((model) => model.minimumThickness)), value,
  );
  const outsideRating = (model: Model, request: Size) => isRangedFolderModel(model)
    ? !rangedFolderFits(model, request.thickness, request.length)
    : model.thickness < request.thickness || model.length < request.length;
  const longest = models.reduce<Model | undefined>((best, row) => !best || row.length > best.length || (row.length === best.length && row.thickness > best.thickness) ? row : best, undefined);
  const thickest = models.reduce<Model | undefined>((best, row) => !best || row.thickness > best.thickness || (row.thickness === best.thickness && row.length > best.length) ? row : best, undefined);
  const optionTitles = options.filter((option) => chosen.includes(option.key)).map((option) => option.title);
  const alternativeBackgauges = electric && (small ? smallBackgaugeKeys : ["manual-backgauge", "backgauge-servo"]).every((key) => chosen.includes(key));
  const backgaugeNote = "Review the manual and servo backgauges as alternative configurations.";
  const optionsHint = small && alternativeBackgauges ? "Manual and servo drives will be quoted separately."
    : !chosen.length ? (folder ? "Use + to add a review item" : ui?.optionsHint ?? "Choose options with the + button")
    : folder ? `${chosen.length} drawing review selected`
    : `${chosen.length} ${chosen.length === 1 ? ui?.optionSingle ?? "option included for review" : ui?.optionPlural ?? "options included for review"}`;
  const activePart = engineering[part], activeApplication = applications[application];

  useEffect(() => {
    const ids = sections.map(([id]) => id === "optional-configurations" ? folder ? "drawing-review" : foot ? "workshop-fit" : id : id);
    const sync = () => {
      const activeSection = ids.findLast((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 160);
      setActive(activeSection ?? ids[0]);
      const action = document.getElementById("qc-hero-actions")?.getBoundingClientRect();
      const quote = document.getElementById("request-a-quote")?.getBoundingClientRect();
      const activeForm = (foot || brake || folder) && ["technical-specifications", "workshop-fit"].some((id) => {
        const bounds = document.getElementById(id)?.getBoundingClientRect();
        return bounds && bounds.top < window.innerHeight - 100 && bounds.bottom > 100;
      });
      setQuickActions(Boolean(!activeForm && action && quote && action.bottom <= 73 && quote.top > window.innerHeight));
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => { window.removeEventListener("scroll", sync); window.removeEventListener("resize", sync); };
  }, [foot, brake, folder]);

  function pickSize(next: Size) {
    setSize(next);
    if (hasSheetFit) {
      setExplicitPick(true);
      setFit(undefined);
      setInvalidField(undefined);
    }
    if (foot || brake || folder) {
      setQuoted(lookup.get(modelKey(next.thickness, next.length)) ?? null);
      if (!keepsRequest) setRequestedSize(undefined);
    }
  }

  function matchSheet(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const thickness = keepsRequest ? parseBendDimension(sheet.thickness) : parseShearDimension(sheet.thickness, brake);
    const length = keepsRequest ? parseBendDimension(sheet.width) : parseShearDimension(sheet.width, true);
    if (thickness === null || length === null) {
      const invalid = thickness === null ? "thickness" : "width";
      setInvalidField(invalid);
      event.currentTarget.querySelector<HTMLInputElement>(`[name="sheet-${invalid}"]`)?.focus();
      return;
    }
    const brakeMatch = brake ? findBrakeFit(models.filter(isBrakeModel), thickness, length) : null;
    const model = rangeFolder ? findRangedFolderFit(rangeModels, thickness, length) : dws ? findDwsFit(models.filter(isDwsModel), thickness, length) : hws ? findHwsFit(models.filter(isHwsModel), thickness, length) : brake ? models.find(({ key }) => key === brakeMatch?.key) ?? null : findShearFit(models, thickness, length);
    setFit({ size: { thickness, length }, model });
    setExplicitPick(true);
    if (model) setSize(model);
    if (foot || brake || folder) {
      setQuoted(model);
      setRequestedSize({ thickness, length });
    }
  }

  function quoteCurrentSelection() {
    if (hasSheetFit && explicitPick) chooseForQuote(selected);
  }

  function chooseForQuote(model?: Model) {
    setQuoted(model ?? null);
    setRequestedSize(keepsRequest ? requestedSize : hasSheetFit ? fit?.size ?? (model ? undefined : size) : model ? undefined : size);
    if (model) {
      setSize(model);
      if (keepsRequest) { setFit(undefined); setExplicitPick(true); }
    }
  }

  function toggleOption(key: string) {
    setChosen((current) => current.includes(key) ? current.filter((value) => value !== key) : [...current, key]);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([rangeFolder ? specificationCsv(rawCsvHeaders ?? [], rangeModels.map(({ values }) => values)) : dws ? dwsCsv(models.filter(isDwsModel), rawCsvHeaders ?? []) : hws ? hwsCsv(models.filter(isHwsModel)) : worktableBrake ? worktableCsv(models.filter(isWorktableBrakeModel), nc) : brake ? we67kCsv(models.filter(isWE67KModel)) : foot ? footCsv(models.filter(isFootModel)) : electric ? energyCsv(models.filter(isElectricModel)) : swingBeam ? qc12yCsv(models.filter((row) => "strokeRate" in row)) : qc11kCsv(models.filter((row) => "stroke" in row))], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = folder || brake ? `ZYRON-${family}-Specifications.csv` : foot ? "ZYRON-Q11-Specifications.csv" : small ? "ZYRON-Q11G-Small-Specifications.csv" : `ZYRON-${family}-specifications.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const family = ws ? "WS" : qws ? "QWS" : dws ? "DWS" : hws ? "HWS" : nc ? "WC67Y" : torsion ? "WC67K" : brake ? "WE67K" : foot ? "Q11" : electric ? "Q11G" : swingBeam ? "QC12Y" : "QC11K";
  const slug = ws ? WS_SLUG : qws ? QWS_SLUG : dws ? DWS_SLUG : hws ? HWS_SLUG : nc ? WC67Y_SLUG : torsion ? WC67K_SLUG : brake ? WE67K_SLUG : foot ? FOOT_SHEAR_SLUG : small ? SMALL_ELECTRIC_PRODUCT_DATA_SLUG : electric ? ENERGY_SHEAR_SLUG : swingBeam ? QC12Y_SLUG : QC11K_SLUG;
  const { hero, specs } = editorial;
  const title = hero.title;
  const prefix = foot ? "Foot Operated " : small ? "Small Electric " : electric ? "Energy-Saving " : "Hydraulic ";
  const cutLabel = ws ? "Fold length" : folder ? "Folding width" : worktableBrake ? "Table length" : brake ? "Bending width" : electric || foot ? "Cutting width" : ui?.lengthLabel ?? "Cutting length";
  const comparisonHeaders = ws ? qwsComparisonHeaders.map((label, index) => index === 2 ? "Max. fold length (mm)" : label) : qws ? qwsComparisonHeaders : dws ? dwsComparisonHeaders : hws ? hwsComparisonHeaders : worktableBrake ? worktableComparisonHeaders(nc) : brake ? we67kHeaders : foot ? footHeaders : electric ? energySpecHeaders : swingBeam ? qc12yHeaders : ui ? qc11kHeaders(ui) : specHeaders;
  const modelDetails = (model: Model) => isRangedFolderModel(model) ? rangedFolderSummary(model) : isDwsModel(model) ? dwsSummary(model) : isHwsModel(model) ? hwsSummary(model) : isWorktableBrakeModel(model) ? worktableSummary(model) : isWE67KModel(model) ? we67kSummary(model) : isFootModel(model) ? [
    ["Listed thickness", `${footValues(model)[1]} mm`], ["Cutting width", `${formatNumber(model.length)} mm`],
    ["Cutting angle", model.angle], ["Drive", "Foot pedal"], ["L × W × H (mm)", dimensionText(model)],
  ] : [
    "strokeRate" in model ? [electric ? "Backgauge travel" : "Backgauge range", `${model.gaugeRange} mm`] : [ui?.strokeLabel ?? "Backgauge stroke", `${formatNumber(model.stroke)} mm`],
    ["strokeRate" in model ? "Cutting angle" : ui?.angleLabel ?? "Rake angle", model.angle],
    ...("strokeRate" in model ? [["Stroke rate", `${model.strokeRate} strokes/min`]] : []),
    [ui?.motorLabel ?? "Motor power", `${model.power} kW`], [ui?.dimensionsLabel ?? "L × W × H (mm)", dimensionText(model)],
  ];
  function compareModels(model: Model) {
    if ((dws || rangeFolder) && model.key === "1.5x2000" && lookup.has("1.5x2500")) return setComparison(["1.5x2000", "1.5x2500"]);
    if (hws && model.key === "2x2000" && lookup.has("3x2000")) return setComparison(["2x2000", "3x2000"]);
    if (isBrakeModel(model) && model.name === (worktableBrake ? WORKTABLE_DEFAULT_MODEL : "135T3200")) {
      const peer = models.find((candidate) => isBrakeModel(candidate) && candidate.name === (worktableBrake ? WORKTABLE_COMPARE_MODEL : "175T3200"));
      if (peer) return setComparison([model.key, peer.key]);
    }
    if (foot && model.key === "1x1300" && lookup.has("1x1000")) return setComparison(["1x1000", "1x1300"]);
    if (swingBeam && model.key === "6x3200" && lookup.has("8x3200")) return setComparison(["6x3200", "8x3200"]);
    const electricPair = isElectricModel(model)
      ? (small ? smallComparisonPair : energyComparisonPair)(models.filter(isElectricModel), model)
      : null;
    setComparison(electricPair ?? defaultComparison(models, model));
  }

  const comparisonRows = comparison ? comparison.map((key) => lookup.get(key)!) : null;
  const [a, b] = comparisonRows?.map((model) => isRangedFolderModel(model) ? rangedFolderComparisonValues(model) : isDwsModel(model) ? dwsComparisonValues(model) : isHwsModel(model) ? hwsValues(model) : isWorktableBrakeModel(model) ? worktableValues(model) : isWE67KModel(model) ? we67kValues(model) : isFootModel(model) ? footValues(model) : isElectricModel(model) ? energyValues(model) : "strokeRate" in model ? qc12yValues(model) : specValues(model)) ?? [];
  const navLinks = (mobile?: boolean) => navigation.map(([id, label]) => <a key={id} aria-current={id === active ? "location" : undefined} href={`#${id}`}
    onClick={mobile ? () => { if (toc.current) toc.current.open = false; } : undefined}>{navLabels?.[id] ?? label}</a>);

  const fitOutsideRating = Boolean(fit?.model && (fit.model.thickness < fit.size.thickness || fit.model.length < fit.size.length));
  const bendingOutsideRating = Boolean(keepsRequest && selected && requestedSize && outsideRating(selected, requestedSize));
  const selectionControls = <>
    {foot ? <table className="qc-foot-models" aria-label="Q11 model selector">
      <thead><tr><th scope="col">Model</th><th scope="col">Cut width</th><th scope="col"><span>Machine L × W × H (mm)</span><span>Body length</span></th></tr></thead>
      <tbody>{models.filter(isFootModel).map((model) => <tr key={model.key} className={model.key === selected?.key ? "qc-foot-selected" : undefined}>
        <th scope="row"><button type="button" aria-pressed={model.key === selected?.key} onClick={() => pickSize(model)}>{model.modelId}</button></th>
        <td>{formatNumber(model.length)} mm</td>
        <td><span>{dimensionText(model)}</span><span>{formatNumber(model.dimensions[0])} mm</span></td>
      </tr>)}</tbody>
    </table> : <>
    <div className="qc-matrix">
      <div className="qc-axis"><span>{folder ? "Sheet thickness (mm)" : brake ? "Nominal force (kN)" : ui?.thicknessLabel ?? `${small ? "Rated" : swingBeam || electric ? "Sheet" : "Plate"} thickness`} ↓</span><span>{ws ? "Fold length (mm)" : folder ? "Folding width (mm)" : worktableBrake ? "Worktable length (mm)" : brake ? "Max. bending width (mm)" : cutLabel} →</span></div>
      <table aria-label={`${family} model selector`}>
        <thead><tr><th scope="col">{ws ? "Length (mm)" : (dws || rangeFolder) ? "Width (mm)" : brake ? "kN" : "mm"}</th>{lengths.map((length) => <th scope="col" key={length} className={(!(small || brake || folder) || selected) && length === size.length ? "qc-axis-active" : ""}>{formatNumber(length)}</th>)}</tr></thead>
        <tbody>{thicknesses.map((thickness) => <tr key={thickness}>
          <th scope="row" className={(!(small || brake || folder) || selected) && thickness === size.thickness ? "qc-axis-active" : ""}>{brake ? formatNumber(thickness) : rangeFolder ? `${rangeThicknessText(thickness)} mm` : dws ? `${thickness} mm` : thickness}</th>
          {lengths.map((length) => {
            const row = lookup.get(modelKey(thickness, length));
            return <td key={length}>{row ? <button type="button" aria-label={`${displayModelName(row)}${brake || folder ? "" : " mm"}${needsModelReview(row) ? " · Engineering review" : ""}`} aria-pressed={row.key === selected?.key} onClick={() => pickSize(row)}><span /></button> : <span aria-label={ui?.unavailableLabel ?? "No listed model"}>–</span>}</td>;
          })}
        </tr>)}
          {dws || rangeFolder ? [rangeFolder ? "Overall length" : "Main motor", "Weight"].map((label, index) => <tr key={label}>
            <th scope="row">{label}</th>
            {lengths.map((length) => {
              const model = lookup.get(modelKey(thicknesses[0], length));
              return <td key={length} className={selected?.length === length ? "qc-axis-active" : ""}>
                {model && isRangedFolderModel(model) ? (index === 0 ? rangedFolderOverallLength(model) : rangedFolderSummary(model)[3][1])
                  : model && isDwsModel(model) ? dwsSummary(model)[index === 0 ? 3 : 5][1] : "–"}
              </td>;
            })}
          </tr>) : null}
        </tbody>
      </table>
      <p className="qc-legend"><span>● &nbsp; {ui?.availableLabel ?? "Listed model"}</span><span>▣ &nbsp; {ui?.selectedLabel ?? "Selected"}</span>{dws || rangeFolder ? null : <span>– &nbsp; {ui?.unavailableLabel ?? "No listed model"}</span>}</p>
      {electric && !small && specs.note ? <div className="qc-reading-note"><strong>How to read the table</strong><p>{specs.note}</p></div> : null}
    </div>
    <div className="qc-mobile-selects">
      <label>{brake ? "Nominal force" : folder ? "Sheet thickness" : ui?.thicknessLabel ?? "Listed thickness"}<select value={size.thickness} onChange={(event) => {
        const thickness = Number(event.target.value);
        const matching = small || brake || folder ? models.find((model) => model.thickness === thickness && model.length === size.length)
          ?? models.find((model) => model.thickness === thickness) : undefined;
        pickSize(matching ?? { ...size, thickness });
      }}>{thicknesses.map((value) => <option key={value} value={value}>{brake ? `${formatNumber(value)} kN` : rangeFolder ? `${rangeThicknessText(value)} mm` : `${value} mm`}</option>)}</select></label>
      <label>{cutLabel}<select value={size.length} onChange={(event) => pickSize({ ...size, length: Number(event.target.value) })}>
        {(small || brake || folder ? lengths.filter((length) => lookup.has(modelKey(size.thickness, length))) : lengths).map((value) => <option key={value} value={value}>{formatNumber(value)} mm</option>)}
      </select></label>
    </div>
    </>}
    {hasSheetFit ? <form className="qc-sheet-fit" onSubmit={matchSheet} noValidate aria-labelledby="qc-fit-title">
      <div className="qc-fit-heading"><h3 id="qc-fit-title">{brake ? "Find by bending load" : ws ? "Fit by fold length" : "Find by sheet size"}</h3><span>{brake ? "Use the force calculated for your part" : folder ? "Use the longest continuous fold" : "Enter your actual dimensions"}</span></div>
      <div className="qc-fit-fields">
        {(["thickness", "width"] as const).map((field) => <label key={field}>{brake ? field === "thickness" ? "Required force (kN)" : "Bend length (mm)" : field === "thickness" ? "Thickness (mm)" : folder ? "Fold length (mm)" : "Cut width (mm)"}
          <input name={`sheet-${field}`} inputMode="decimal" required value={sheet[field]} placeholder={folder ? field === "thickness" ? rangeFolder ? "0.8" : dws ? "1.2" : "1.8" : "1850" : brake ? field === "thickness" ? worktableBrake ? "900" : "1200" : "3000" : field === "thickness" ? foot ? "0.8" : "1.5" : foot ? "1200" : "1450"}
            aria-invalid={invalidField === field || undefined} aria-describedby="qc-fit-note" onChange={(event) => {
              setSheet({ ...sheet, [field]: event.target.value });
              setFit(undefined);
              setInvalidField(undefined);
              if (foot || brake || folder) { setQuoted(null); setRequestedSize(undefined); setExplicitPick(false); }
            }} />
        </label>)}
        <button type="submit" className="qc-btn qc-dark">Find a fit <ArrowRight size={17} /></button>
      </div>
      <div id="qc-fit-note" role="status" className={invalidField || fitOutsideRating || bendingOutsideRating || (fit && !fit.model) ? "qc-fit-error" : fit ? "qc-fit-ok" : undefined}>
        {invalidField ? (brake ? (invalidField === "width" ? "Enter a positive bend length in mm." : "Enter a positive required force in kN.") : `Enter a positive ${invalidField === "width" ? folder ? "fold length" : "cut width" : "thickness"} in mm.`)
          : bendingOutsideRating ? (ws ? "The selected model falls outside the listed sheet thickness or fold length. Ask ZYRON to review an alternative." : qws ? "The selected model falls outside the listed sheet thickness or folding width. Ask ZYRON to review an alternative." : folder ? "The selected model is below your required sheet thickness or fold length. Ask ZYRON to review an alternative." : "The selected model is below your required force or bend length. Ask ZYRON to review an alternative.")
          : fitOutsideRating ? "The selected model falls outside your sheet dimensions. Request an engineering review."
          : folder ? fit?.model ? `Review ${displayModelName(fit.model)} with your ${ws ? "sheet grade and profile" : qws ? "sheet grade and air supply" : "material, tools and part drawing"}.`
            : fit ? <>No matching {family} covers both dimensions. <a className="qc-line-link" href="#request-a-quote">Request an engineering review</a>.</>
            : "Enter your sheet thickness and fold length for an initial match."
          : brake ? fit?.model ? `Review ${displayModelName(fit.model)} with your material, tools and part drawing.`
            : fit ? `No matching ${family}. Send your drawing, material grade and tooling details for a review.`
            : "Enter the calculated force and the longest bend for an initial match."
          : fit?.model ? `${fit.size.thickness} × ${fit.size.length.toLocaleString("en-US")} mm ${foot ? "· Check" : "fits"} ${family}-${modelName(fit.model)}. Confirm grade, strength and surface requirements.`
          : fit && foot ? <p>No matching Q11 for {fit.size.thickness} × {formatNumber(fit.size.length)} mm. Send the material grade and part size for a review.</p>
          : fit ? <><p>No listed small electric shear covers {fit.size.thickness} × {fit.size.length.toLocaleString("en-US")} mm. Request a review below.</p>
            <a className="qc-inline qc-line-link" href={productPublicPath(ENERGY_SHEAR_SLUG)}>View the energy-saving electric shear <ArrowUpRight size={16} /></a></>
          : foot ? "We’ll show the narrowest listed model for your sheet size." : "We’ll show the narrowest model that meets both dimensions."}
      </div>
      {brake ? <Link className="qc-inline qc-line-link" href={bendingGuide}>Estimate air bending force <ArrowUpRight size={16} /></Link> : null}
      {folder ? <a className="qc-inline qc-line-link" href="#drawing-review">Check your drawing <ArrowDown size={16} /></a> : null}
    </form> : null}
  </>;

  const downloadSpecs = <button type="button" className="qc-inline qc-download" onClick={download}><ArrowDownToLine size={17} /> {ui?.downloadCsv ?? "Download specs (.csv)"}</button>;

  return <>
    <header id="overview" className="qc-stage">
      <div className="qc-wrap">
        {children}
        <div className="qc-hero">
          <div className="qc-hero-copy"><p className="qc-overline">{hero.eyebrow}</p>
            <h1>{ws && title === WS_NAME ? <>Manual<br /> Sheet Metal<br /> Folding Machine</> : qws && title === QWS_NAME ? <>Pneumatic<br /> Sheet Metal<br /> Folding Machine</> : dws && title === DWS_NAME ? <>Electric<br /> Sheet Metal<br /> Folding Machine</> : hws && title === HWS_NAME ? <>Hydraulic<br /> Sheet Metal<br /> Folding Machine</> : nc && title === WC67Y_NAME ? <>NC Hydraulic<br /> Press Brake</> : torsion && title === WC67K_NAME ? <>Torsion Bar CNC<br /> Press Brake</> : brake && title === "Electro-Hydraulic Servo CNC Press Brake" ? <>Electro-Hydraulic<br /> Servo CNC<br /> Press Brake</> : title.startsWith(prefix) ? <>{prefix.trim()}<br className="qc-hero-break" /> {title.slice(prefix.length)}</> : title}</h1>
            {hero.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
          <figure className="qc-hero-figure">
            <button type="button" className="qc-picture-button qc-machine" onClick={() => setZoom(views[angle])} aria-label="Enlarge machine image">
              <Qc11kImageView item={views[angle]} priority={angle === 0} />
            </button>
            <figcaption>{(!rangeFolder || views.length > 1) ? <Pager label="view" count={views.length} current={angle} change={setAngle} /> : null}<button type="button" className="qc-round" aria-label="Open machine image full size" onClick={() => setZoom(views[angle])}><Maximize size={18} /></button></figcaption>
          </figure>
          <div id="qc-hero-actions" className="qc-hero-actions">
            <a className="qc-btn qc-primary" href={hero.primaryCta.href}>{hero.primaryCta.label} <ArrowDown size={18} /></a>
            <a className="qc-btn qc-outline" href={hero.secondaryCta.href} onClick={quoteCurrentSelection}>{hero.secondaryCta.label} <ArrowUpRight size={18} /></a>
          </div>
        </div>
        <div className="qc-figures">
          <div><small>{ui?.countLabel ?? "Listed models"}</small><strong>{models.length}</strong></div>
          {folder ? <>
            <a href="#technical-specifications" onClick={() => thickest && pickSize(thickest)}><small>Listed sheet thickness</small>
              <strong>{rangeFolder && rangeModels.length ? formatFolderThickness(minimumThickness, thicknesses.at(-1)!) : thicknesses.length ? (thicknesses.length > 1 ? `${thicknesses[0]}–${thicknesses.at(-1)}` : thicknesses[0]) : "—"} <em>mm</em></strong><ArrowUpRight size={19} /></a>
            <a href="#technical-specifications" onClick={() => longest && pickSize(longest)}><small>{ws ? "Max. fold length" : "Folding width"}</small>
              <strong>{lengths.length ? `${formatNumber(lengths[0])}–${formatNumber(lengths.at(-1)!)}` : "—"} <em>mm</em></strong><ArrowUpRight size={19} /></a>
          </> : brake ? <>
            <a href="#technical-specifications" onClick={() => initial && pickSize(initial)}><small>Nominal force</small>
              <strong>{thicknesses.length ? `${formatNumber(thicknesses[0])}–${formatNumber(thicknesses[thicknesses.length - 1])}` : "—"} <em>kN</em></strong><ArrowUpRight size={19} /></a>
            <a href="#technical-specifications" onClick={() => initial && pickSize(initial)}><small>{worktableBrake ? "Worktable length" : "Max. bending width"}</small>
              <strong>{lengths.length ? `${formatNumber(lengths[0])}–${formatNumber(lengths[lengths.length - 1])}` : "—"} <em>mm</em></strong><ArrowUpRight size={19} /></a>
          </> : foot ? <>
            <a href="#technical-specifications" onClick={() => initial && pickSize(initial)}><small>Listed thickness</small>
              <strong>{thickest ? (isFootModel(thickest) ? footValues(thickest)[1] : thickest.thickness) : "—"} <em>mm</em></strong><ArrowUpRight size={19} /></a>
            <a href="#technical-specifications" onClick={() => longest && pickSize(longest)}><small>Cutting widths</small>
              <strong>{lengths.length ? `${formatNumber(lengths[0])}–${formatNumber(lengths[lengths.length - 1])}` : "—"} <em>mm</em></strong><ArrowUpRight size={19} /></a>
          </> : (small ? [{ model: thickest, label: thickest ? `Longest cut at ${thickest.thickness} mm` : "Thickest listed sheet" }, { model: longest, label: "Widest model" }] : [{ model: longest, label: electric ? "Wide sheet model" : ui?.longestLabel ?? "Longest listed cut" }, { model: thickest, label: electric ? "Thick sheet model" : ui?.thickestLabel ?? "Thickest listed plate" }]).map(({ model, label }, index) => {
            if (!model) return null;
            return <a key={index} href="#technical-specifications" onClick={() => pickSize(model)}><small>{label}</small>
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
          <summary>{ui?.navSections ?? "Sections"}</summary><div>{navLinks(true)}</div>
        </details>
        <a href="#request-a-quote" className="qc-inline" onClick={quoteCurrentSelection}>{ui ? hero.secondaryCta.label : "Request a quote"} <ArrowUpRight size={17} /></a>
      </div>
    </nav>

    <main>
      <section id="technical-specifications" className="qc-wrap qc-zone">
        <Heading number="01" label={specs.eyebrow} title={specs.title} description={specs.description} />
        {models.length ? <>
          <div className="qc-finder">
            {hasSheetFit ? <div className="qc-small-controls">{selectionControls}</div> : selectionControls}
            <div className="qc-spec-panel" id={nc || folder ? "qc-model-result" : undefined}>
              <div aria-live="polite">
                <p className="qc-overline">{family}</p>
                <h3>{selected ? <>{displayModelName(selected)}{brake || folder ? null : <> <em>mm</em></>}</> : brake || folder ? `No matching ${family}` : ui?.reviewRequired ?? "Review required"}</h3>
                {selected ? <dl>{modelDetails(selected).map(([label, value], index) =>
                  <div key={index}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
                  : <p>{folder ? "Send the material grade, longest fold and section drawing for review." : brake ? "Send the calculated bending force, bend length, material grade and drawing for review." : foot ? "Send your sheet grade and part dimensions for a capacity review." : ui?.reviewNote ?? "No listed model pairs these dimensions. Include your plate grade and required cut length for a capacity check."}</p>}
                {(worktableBrake || folder) && selected && specs.note ? <div className="qc-tp10s"><strong>{ws ? "Check the second fold" : qws ? "Check your air supply" : dws ? "Check the finished angle" : hws ? "Check the material" : nc ? "E21 NC control" : "TP10S included"}</strong><p>{specs.note}</p></div> : null}
                {selected && needsModelReview(selected) ? <p className="qc-review-note"><strong>{QC12Y_REVIEW}.</strong> Cuts over 6,000 mm require engineering confirmation.</p> : null}
              </div>
              <div className="qc-spec-actions"><a className="qc-btn qc-dark" href="#request-a-quote" onClick={() => chooseForQuote(selected)}>{selected ? ui?.quoteModel ?? "Quote this model" : ui?.askReview ?? "Ask for a review"} <ArrowUpRight size={17} /></a>
                {selected && models.length > 1 ? <button type="button" className="qc-inline" onClick={() => compareModels(selected)}><Columns2 size={16} /> {ui?.compare ?? "Compare"}</button> : null}</div>
            </div>
          </div>
          {nc || folder ? <div className="qc-nc-specs-tools" onClick={(event) => {
            if (!(event.target instanceof Element)) return;
            const link = event.target.closest<HTMLAnchorElement>("a[data-model-key]");
            const model = link?.dataset.modelKey ? lookup.get(link.dataset.modelKey) : undefined;
            if (model) pickSize(model);
          }}>{modelTable}{downloadSpecs}</div> : <>{downloadSpecs}{modelTable}</>}
        </> : <p>{ui?.emptyModels ?? "Contact ZYRON to confirm listed models and specifications."}</p>}
      </section>

      <section id="product-details" className="qc-cool">
        <div id="core-advantages" className="qc-wrap qc-zone">
          <Heading number="02" label={editorial.engineering.eyebrow} title={editorial.engineering.title} description={editorial.engineering.description} />
          {activePart ? <div className="qc-engineering">
            {activePart.src ? <button type="button" className="qc-picture-button qc-part-image" aria-label={`Enlarge ${activePart.title.split(" · ")[0]}`} onClick={() => setZoom(activePart)}>
              <Qc11kImageView item={activePart} cover /><span className="qc-round"><Maximize size={18} /></span>
            </button> : null}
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
              {item.src ? <span className="qc-thumb"><Thumbnail item={item} cover /></span> : null}{item.title.split(" · ")[0]}
            </button>)}
          </div>
          {advantages}
        </div>
      </section>

      {materials}

      {foot ? workshop ? <FootWorkshopFit copy={workshop} models={models.filter(isFootModel)}
        selected={ratedModel && isFootModel(ratedModel) ? ratedModel : undefined}
        space={workshopSpace} onSpace={setWorkshopSpace} onModel={(model) => {
          chooseForQuote(model);
          if (fit) setFit({ ...fit, model });
          setExplicitPick(true);
        }} /> : null : <section id={folder ? "drawing-review" : "optional-configurations"} className="qc-cool"><div className="qc-wrap qc-zone">
        {folder ? <span id="optional-configurations" /> : null}
        <Heading number="04" label={editorial.options.eyebrow} title={editorial.options.title} description={editorial.options.description} />
        <div className="qc-options">{options.map((item, index) => {
          const added = chosen.includes(item.key);
          return <article key={item.key}>{folder ? <p className="qc-overline"><span>{String(index + 1).padStart(2, "0")}</span></p> : <button type="button" className="qc-picture-button qc-option-image" aria-label={`View ${item.title}`} onClick={() => setZoom(item)}>
            <Qc11kImageView item={item} cover /><span className="qc-round"><Maximize size={17} /></span></button>}
            <div className="qc-option-title"><h3>{item.title}</h3><button type="button" className="qc-round" aria-pressed={added} aria-label={`${added ? "Remove" : "Add"} ${item.title}`} onClick={() => toggleOption(item.key)}>{added ? <X size={18} /> : <Plus size={18} />}</button></div>
            <p>{item.description}</p></article>;
        })}</div>
        <div className="qc-options-foot"><span aria-live="polite">{optionsHint}</span><a href="#request-a-quote" onClick={quoteCurrentSelection} className="qc-inline">{ui?.reviewInquiry ?? "Review your inquiry"} <ArrowRight size={18} /></a></div>
      </div></section>}

      <section id="industry-applications" className="qc-cases" aria-label={editorial.applications.title}>
        {activeApplication?.src ? <div className="qc-case-image"><Qc11kImageView item={activeApplication} cover /></div> : null}
        <div className="qc-wrap qc-zone">
          <p className="qc-overline"><span>05</span>{editorial.applications.eyebrow}</p>
          {applications.map((item, index) => <article key={item.key} hidden={application !== index}><h2>{item.title}</h2><p>{item.description}</p>{(brake || folder) && item.href ? <Link className="qc-inline qc-brake-industry-link" href={item.href}>{item.linkLabel || "View industry"} <ArrowUpRight size={16} /></Link> : null}
          </article>)}
          {editorial.applications.description ? <p>{editorial.applications.description}</p> : null}
          {activeApplication ? <Pager label="application" count={applications.length} current={application} change={setApplication} /> : null}
          <div className="qc-case-rail">
            {applications.map((item, index) => <button key={item.key} type="button" aria-pressed={index === application} onClick={() => setApplication(index)}><span>{String(index + 1).padStart(2, "0")}</span>{item.shortTitle || item.title}</button>)}
          </div>
        </div>
      </section>

      {faq}

      <section id="request-a-quote" className="qc-quote">
        <div className="qc-wrap qc-zone qc-quote-grid">
          <div><p className="qc-overline">{quote.eyebrow}</p><h2>{quote.title}</h2>
            <p>{quote.description}</p>
            {email ? <a href={`mailto:${email}`} className="qc-inline">{email} <ArrowUpRight size={17} /></a> : null}
            <div className="qc-quote-summary"><p>{ui?.modelForReview ?? "Model for review"}</p><h3 aria-live="polite">{quoted ? `${folder ? "" : family + " "}${displayModelName(quoted)}${brake || folder ? "" : " mm"}${needsModelReview(quoted) ? " · Engineering review" : ""}` : requestedSize ? `${formatNumber(requestedSize.thickness)} ${brake ? "kN" : "mm"} × ${formatNumber(requestedSize.length)} mm · ${ui?.reviewRequested ?? "Review requested"}` : ui?.helpSelect ?? "Help me choose"}</h3>
              {hasSheetFit && quoted && requestedSize ? <p>{folder ? `Required fold: ${requestedSize.thickness} mm sheet × ${formatNumber(requestedSize.length)} mm` : brake ? `Required bend: ${formatNumber(requestedSize.thickness)} kN × ${formatNumber(requestedSize.length)} mm` : `Required cut: ${requestedSize.thickness} mm sheet × ${formatNumber(requestedSize.length)} mm width`}
                {outsideRating(quoted, requestedSize) ? " · Outside this model’s rating. Request an alternative." : ""}</p> : null}
              {foot && workshopSpace ? <p>Available floor area: {formatNumber(workshopSpace.length)} × {formatNumber(workshopSpace.depth)} mm</p> : null}
              <div className="qc-summary-actions"><a href="#technical-specifications" className="qc-inline">{ui?.changeModel ?? "Change model"} <ArrowUp size={16} /></a>
                {quoted || requestedSize ? <button type="button" className="qc-inline" onClick={() => { setQuoted(null); setRequestedSize(undefined); setExplicitPick(false); if (rangeFolder) { setSheet({ thickness: "", width: "" }); setFit(undefined); setInvalidField(undefined); if (initial) setSize(initial); } }}>{ui?.clearSelection ?? "Clear selection"}</button> : null}</div>
              {optionTitles.length ? <ul>{options.filter((item) => chosen.includes(item.key)).map((item) => <li key={item.key}>{item.title}
                <button type="button" className="qc-round" aria-label={`Remove ${item.title} from inquiry`} onClick={() => toggleOption(item.key)}><X size={16} /></button></li>)}</ul> : null}
              {alternativeBackgauges ? <p>{backgaugeNote}</p> : null}
              {worktableBrake && optionTitles.length ? <p>ZYRON will review compatibility with your model, tooling and drawing.</p> : null}
            </div>
          </div>
          <ProductDetailInquiry ui={ui} content={quote} productId={productId} productName={productName} slug={slug}
            qc11k={{ model: quoted ? displayModelName(quoted) : null, requestedSize, ...(foot ? { workshopSpace } : { options: optionTitles, alternativeBackgauges }), family, outsideRating: hasSheetFit && !!(quoted && requestedSize && outsideRating(quoted, requestedSize)), engineeringReview: swingBeam && Boolean(quoted && needsModelReview(quoted) || requestedSize && requestedSize.length > 6000) }} />
        </div>
      </section>
    </main>

    {quickActions ? <div className="qc-quick-actions"><a className="qc-btn" href="#technical-specifications">{ui ? hero.primaryCta.label : "Find your model"}</a><a className="qc-btn qc-primary" href="#request-a-quote" onClick={quoteCurrentSelection}>{ui ? hero.secondaryCta.label : "Request a quote"}</a></div> : null}

    {zoom ? <Dialog variant="image" label={zoom.alt} onClose={() => setZoom(null)}>
      <div className="qc-zoom-frame"><Image unoptimized src={zoom.src} alt={zoom.alt} fill sizes="90vw" /></div>
      {"title" in zoom ? <div className="qc-zoom-copy"><h3>{zoom.title}</h3><p>{zoom.description}</p>
        {options.some(({ key }) => key === zoom.key) ? <button type="button" className="qc-btn qc-dark" onClick={() => toggleOption(zoom.key)}>{chosen.includes(zoom.key) ? ui?.removeFromInquiry ?? "Remove from inquiry" : ui?.addToInquiry ?? "Add to inquiry"}</button> : null}</div> : null}
    </Dialog> : null}

    {comparison && comparisonRows && a && b ? <Dialog variant="comparison" label={ui?.comparisonTitle ?? `Compare ${family} models`} onClose={() => setComparison(null)}>
      <p className="qc-overline">{family} · {ui?.comparisonLabel ?? "Technical data"}</p><h2>{ui?.comparisonTitle ?? "Compare models"}</h2>
      <div className="qc-select-pair">{comparison.map((key, index) => <label key={index}>{index === 0 ? ui?.modelA ?? "Model A" : ui?.modelB ?? "Model B"}
        <select value={key} onChange={(event) => setComparison(index === 0 ? [event.target.value, comparison[1]] : [comparison[0], event.target.value])}>
          {models.map((model) => <option key={model.key} value={model.key} disabled={model.key === comparison[1 - index]}>{displayModelName(model)}</option>)}
        </select></label>)}</div>
      <ComparisonTable a={a} b={b} headers={comparisonHeaders} />
      <div className="qc-compare-actions">{comparisonRows.map((model, index) => <a href="#request-a-quote" className="qc-btn qc-dark" key={model.key} onClick={() => { setComparison(null); chooseForQuote(model); }}>{index === 0 ? ui?.quoteA ?? "Quote model A" : ui?.quoteB ?? "Quote model B"}</a>)}</div>
      <p className="qc-compare-note">{ws ? "Check the material grade and finished angle on a sample. Leave room for the full blank and the travel of the folding beam." : qws ? "Confirm the material and finished angle on a sample. Check the available air pressure and airflow at the machine for your planned cycle rate." : dws ? "Check sheet grade and fold length together. The listed 55° minimum bending angle is a machine specification. Verify the finished angle on a sample." : hws ? "Check thickness and folding width on the same model. Confirm material grade, inside radius and clearance for return flanges before ordering." : nc ? WC67Y_REVIEW : torsion ? WC67K_REVIEW : brake ? "Confirm the required force, working length and tooling limits for your material, thickness, forming method and V-die opening." : foot ? "The listed thickness depends on material grade and tensile strength. Confirm capacity for the sheet you plan to cut." : small ? "Check the listed thickness for your sheet grade. Allow room for loading and collecting the cut blanks." : electric ? "Confirm capacity for the sheet grade. Motor power is a nameplate rating. Measure consumption over a complete batch to compare energy use." : swingBeam ? "Confirm capacity for your material grade and tensile strength. Allow time for loading and discharge when estimating output." : ui?.comparisonNote ?? "Compare thickness and length within one column. Final capacity depends on the grade and tensile strength of your plate."}</p>
      <div className="qc-print-foot"><small>{ui?.printBrand ?? "ZYRON Heavy Industry"} · {email}</small>
        <button type="button" className="qc-inline" onClick={() => window.print()}><ArrowDownToLine size={17} /> {ui?.printButton ?? "Print / Save PDF"}</button></div>
    </Dialog> : null}
    {comparison && a && b ? createPortal(
      <div data-product-detail-print={torsion ? WC67K_SLUG : undefined} className={`qc11k qc-print-sheet${brake ? " qc-we67k-print" : ""}`}>
        <p className="qc-overline">{ui?.printBrand ?? "ZYRON Heavy Industry"} · {family} {ui?.printSeries ?? "Series"}</p>
        <h2>{title}</h2>
        <p>{ui?.printHeading ?? "Technical comparison"} · {a[0]}{brake || folder ? "" : " mm"} {ui?.printAnd ?? "and"} {b[0]}{brake || folder ? "" : " mm"}</p>
        {swingBeam || electric || foot || brake || folder ? <div className="qc-print-machine"><Qc11kImageView item={views[0]} /></div> : null}
        <ComparisonTable a={a} b={b} headers={comparisonHeaders} />
        <h3>{rangeFolder ? "Drawing review" : ui?.printPlanning ?? "Planning your installation"}</h3>
        <p>{ws ? "Send the sheet grade, thickness, longest fold, finished angle and flange dimensions. Include a section drawing and the quantity per batch." : qws ? "Send the sheet grade, thickness, longest fold, finished angle and flange dimensions. Include your planned cycle rate, air pressure and airflow." : dws ? "Confirm material grade and verify the finished angle on a first part. Include the longest continuous fold, flange dimensions and power supply in your inquiry." : hws ? "Confirm sheet grade, inside radius, longest fold and flange clearance with the section drawing. Check floor space for panel handling and maintenance." : brake ? "Provide the longest bend, inside radius, flange dimensions and angle tolerance. Check upright spacing and throat depth for parts that extend into the frame." : ui?.printNote ?? <>Confirm material grade, tensile strength and the listed thickness and cutting length together. {foot ? " Allow room for pedal access, loading, collection and maintenance. Confirm the workshop layout with ZYRON." : " Allow room for sheet feeding, discharge and service access. Confirm final dimensions and configuration with ZYRON."}</>}</p>
        <p>{email} · www.zyroncnc.com{productPublicPath(slug)}</p>
      </div>, document.body,
    ) : null}
  </>;
}
