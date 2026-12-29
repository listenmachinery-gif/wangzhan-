import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useInquiryTracking } from "@/components/analytics/useInquiryTracking";
import { findZysFits, isZyt, isZyst, parseZysDimension, zysArea, zysNumber, type LaserContent, type LaserModel } from "@/lib/product-detail/zys-content";
import { isZytModel, ZYT_SLUG, zytRange, zytTravel } from "@/lib/product-detail/zyt-schema";
import { emptyZytTube, ZytTubeFields, type ZytTube } from "./ZytSpecifications";
import { ZYS_SLUG } from "@/lib/product-detail/zys-schema";
import { ZYST_SLUG } from "@/lib/product-detail/zyst-schema";
import { ZystTubeFeedback, ZystTubeFields, type TubeControls } from "./ZystTubeFields";

const intents = ["Machine quotation", "Test cut request", "Configuration review", "Test cut review"] as const;
export type ZysIntent = (typeof intents)[number];

export function ZysQuote({ content, model, selectModel, size, setSize, intent, setIntent, chosen, samples, clearSample, clearChoices, tube, zytTube, setZytTube, componentQuestion, clearComponent, productId, productName, email, preview }: {
  content: LaserContent;
  model: LaserModel;
  selectModel(id: LaserModel["id"]): void;
  size: [string, string];
  setSize(size: [string, string]): void;
  intent: ZysIntent;
  setIntent(value: ZysIntent): void;
  chosen: string[];
  samples: LaserContent["samples"];
  clearSample(id: string): void;
  tube: TubeControls;
  zytTube: ZytTube;
  setZytTube(value: ZytTube): void;
  componentQuestion: string;
  clearComponent(): void;
  clearChoices(): void;
  productId: string;
  productName: string;
  email: string;
  preview?: boolean;
}) {
  const zyst = isZyst(content) ? content : null;
  const zyt = isZyt(content);
  const family = zyt ? "ZYT" : zyst ? "ZYST" : "ZYS";
  const slug = zyt ? ZYT_SLUG : zyst ? ZYST_SLUG : ZYS_SLUG;
  const tracking = useInquiryTracking(`${family.toLowerCase()}-request-a-quote`, slug);
  const [review, setReview] = useState<{ requirement: string; fields: Record<string, string> } | null>(null);
  const summary = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (review && !summary.current?.open) summary.current?.showModal();
    if (!review && summary.current?.open) summary.current.close();
  }, [review]);
  const [status, setStatus] = useState<{ message: string; error?: boolean } | null>(null);
  const [sending, setSending] = useState(false);
  const length = parseZysDimension(size[0]);
  const width = parseZysDimension(size[1]);
  const hasDimensions = length !== null && width !== null;
  const invalidSize = size.some((value) => !!value.trim()) && !hasDimensions;
  const fits = !isZytModel(model) && hasDimensions && findZysFits([model], length, width).length > 0;
  const scale = hasDimensions ? Math.min(210 / length, 90 / width) : 1;
  const outlineWidth = hasDimensions ? length * scale : 210;
  const outlineHeight = hasDimensions ? width * scale : 90;
  const copy = content.copy["request-a-quote"];

  async function send(requirement: string, fields: Record<string, string>) {
    if (sending || preview) return;
    setSending(true);
    setStatus(null);
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...fields, productId, productSlug: slug, productName, productInterest: productName,
          modelSeries: family, sourcePage: `/products/${slug}`, requirement,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Inquiry could not be sent.");
      tracking.trackSuccessfulSubmit(fields.website);
      formRef.current?.reset();
      setReview(null);
      setStatus({ message: result.message || "Your inquiry has been received." });
    } catch (error) {
      setStatus({ error: true, message: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setSending(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setStatus(null);
    if (invalidSize) {
      setStatus({ message: "Enter both sheet dimensions as positive numbers, or leave both fields empty.", error: true });
      return;
    }
    const data = new FormData(event.currentTarget);
    const read = (key: string) => String(data.get(key) ?? "").trim();
    if (zyst) {
      const invalidMeasurement = ["power", "thickness", "wall", "tubeLength"].some((key) => read(key) && parseZysDimension(read(key)) === null);
      const power = parseZysDimension(read("power"));
      if (invalidMeasurement || (tube.value.size && parseZysDimension(tube.value.size) === null)) {
        setStatus({ message: "Enter positive numbers for power and dimensions.", error: true });
        return;
      }
      if (power !== null && (power < zyst.limits.laser_power_min_w || power > zyst.limits.laser_power_max_w)) {
        setStatus({ message: `Enter power from ${zysNumber.format(zyst.limits.laser_power_min_w)} to ${zysNumber.format(zyst.limits.laser_power_max_w)} W.`, error: true });
        return;
      }
      if (Boolean(tube.value.profile) !== Boolean(tube.value.size.trim())) {
        setStatus({ message: "Enter both tube profile and outside size, or leave both fields empty.", error: true });
        return;
      }
    }
    if (zyt && (["wall", "tubeLength", "batch"].some((key) => read(key) && parseZysDimension(read(key)) === null) ||
      (zytTube.size.trim() && parseZysDimension(zytTube.size) === null))) {
      setStatus({ message: "Enter positive tube dimensions and batch size.", error: true });
      return;
    }
    const requirement = [
      `Request type: ${intent}`, `Machine model: ${model.id} (${isZytModel(model) ? "Y-axis travel " + zytTravel(model) : zysArea(model)})`,
      read("power") && `Preferred laser power: ${read("power")}${zyst ? " W" : ""}`,
      read("grade") && `${zyst ? "Sheet grade" : "Material"}: ${read("grade")}`,
      read("thickness") && `Sheet thickness: ${read("thickness")} mm`,
      hasDimensions && `Sheet dimensions: ${length} × ${width} mm`,
      zyst && tube.value.profile && `Tube profile: ${tube.value.profile}; outer size: ${tube.value.size} mm`,
      zyt && `Tube profile: ${zytTube.profile}${zytTube.size ? "; outer size: " + zytTube.size + " mm" : ""}`,
      (zyst || zyt) && read("wall") && `Tube wall thickness: ${read("wall")} mm`,
      (zyst || zyt) && read("tubeLength") && `Tube stock length: ${read("tubeLength")} mm`,
      (zyst || zyt) && read("tubeGrade") && `Tube grade: ${read("tubeGrade")}`,
      zyt && read("batch") && `Batch size: ${read("batch")} pcs`,
      zyt && componentQuestion && `Component to review: ${componentQuestion}`,
      ...samples.map((sample) => `Test-cut reference: ${sample.id} · ${sample.title}\nInspect: ${sample.description}`),
      chosen.length > 0 && `Configuration for review: ${chosen.join(", ")}`,
      read("requirement") && `Part requirements: ${read("requirement")}`,
    ].filter(Boolean).join("\n");
    const fields = {
      name: read("name"), email: read("email"), website: read("website"),
      material: read("grade") || read("tubeGrade"), thicknessRange: read("thickness"), workingLength: size[0],
    };
    if (zyst || zyt) setReview({ requirement, fields });
    else if (preview) setStatus({ message: "CMS preview. Open the public product page to send an inquiry." });
    else void send(requirement, fields);
  }

  return <section id="request-a-quote" className="night"><div className="wrap space quote">
    <div className="quoteIntro">
      <div className="tag">07 <i />{copy.eyebrow}</div><h2>{copy.title}<br />{model.id}</h2>
      <p>{copy.description}</p>
      {email && <a className="textlink" href={`mailto:${email}`}>{email}<ArrowUpRight className="icon" /></a>}
      {isZytModel(model) ? <div className="jobPreview"><b>{model.id} &nbsp; / &nbsp; {zytRange(model.roundDiameterMm, true)}</b>
        <svg viewBox="0 0 320 160" aria-label={zytTube.profile === "Square" ? "Square tube cross section" : zytTube.profile === "Round" ? "Round tube cross section" : "Tube profile requires drawing review"} role="img">
          <path d="M75 80H245 M160 15V145" stroke="#89949b" strokeDasharray="5 5" />
          {zytTube.profile === "Square" ? <rect x="105" y="25" width="110" height="110" fill="#293921" stroke="#80C900" /> : zytTube.profile === "Round" && <circle cx="160" cy="80" r="55" fill="#293921" stroke="#80C900" />}
        </svg>
        <p>Square side · {zytRange(model.squareSideMm)}</p><p>Y-axis travel · {zytTravel(model)}</p>
      </div> : <div className="jobPreview" id="sheet-check"><b>{model.id} &nbsp; / &nbsp; {zysArea(model)}</b>
        <svg viewBox="0 0 320 160" aria-label="Sheet proportions" role="img">
          <rect x={170 - outlineWidth / 2} y={69 - outlineHeight / 2} width={outlineWidth} height={outlineHeight} fill={fits ? "#354825" : "#31383b"} stroke={fits ? "#80C900" : "#798188"} strokeDasharray="4 4" />
          <g fontSize="12" fill="#d8dde0" textAnchor="middle"><text x="170" y="143">{hasDimensions ? `${zysNumber.format(length)} mm` : "Sheet length"}</text>
            <text transform="translate(25 69) rotate(-90)">{hasDimensions ? `${zysNumber.format(width)} mm` : "Sheet width"}</text></g>
        </svg>
        <p id="sizeFeedback" className={hasDimensions && !fits ? "warn" : ""} aria-live="polite">{hasDimensions ? fits ? `The sheet dimensions fit ${model.id}.` : `Check the working area for ${model.id}.` : "Enter stock dimensions to preview the sheet."}</p>
      </div>}
    </div>
    <form ref={formRef} id="inquiry" aria-label={`${family} inquiry`} onSubmit={submit} onFocus={tracking.trackStart} onReset={() => {
      setSize(["", ""]);
      setIntent("Machine quotation");
      clearSample("");
      tube.change({ profile: "", size: "" });
      clearChoices();
      setZytTube(emptyZytTube);
      clearComponent();
    }}>
      <label className="full">Request type<select name="intent" value={intent} onChange={(e) => { const next = intents.find((value) => value === e.target.value); if (next) setIntent(next); }}>{intents.filter((value) => zyst || zyt ? value !== "Test cut request" : value !== "Test cut review").map((value) => <option key={value}>{value}</option>)}</select></label>
      {chosen.length > 0 && <div className="selected full">{chosen.join(" + ")} <button type="button" onClick={clearChoices}>Clear configuration</button></div>}
      {samples.map((sample) => <div className="selected full" key={sample.id}>{sample.title} · {sample.id} <button type="button" onClick={() => clearSample(sample.id)}>Clear sample</button></div>)}
      {zyt && componentQuestion && <div className="selected full">{componentQuestion} <button type="button" onClick={clearComponent}>Clear component</button></div>}
      <label className="full">Machine model<select name="model" value={model.id} onChange={(e) => { const next = content.models.find(({ id }) => id === e.target.value); if (next) selectModel(next.id); }}>{content.models.map((entry) => <option key={entry.id} value={entry.id}>{entry.id}{!isZytModel(entry) && ` · ${zysArea(entry)}`}</option>)}</select></label>
      {!isZyt(content) && <>
      {isZyst(content) ? <label className="full">Preferred laser power (W)<input name="power" inputMode="decimal" maxLength={15} placeholder={`${zysNumber.format(content.limits.laser_power_min_w)}–${zysNumber.format(content.limits.laser_power_max_w)} W or leave blank for advice`} /></label>
        : <label className="full">Preferred laser power<select name="power"><option value="">Recommend a power for my parts</option>{content.power.map((watts) => <option key={watts}>{zysNumber.format(watts)} W</option>)}</select></label>}
      <label>{zyst ? "Sheet grade" : "Material"}<input name="grade" maxLength={100} placeholder="Material and grade" /></label>
      <label>{zyst ? "Sheet thickness (mm)" : "Thickness (mm)"}<input name="thickness" inputMode="decimal" maxLength={15} placeholder="Sheet thickness" /></label>
      <label>Sheet length (mm)<input name="lengthmm" inputMode="decimal" maxLength={15} placeholder="Full stock length" value={size[0]} onChange={(e) => setSize([e.target.value, size[1]])} /></label>
      <label>Sheet width (mm)<input name="widthmm" inputMode="decimal" maxLength={15} placeholder="Full stock width" value={size[1]} onChange={(e) => setSize([size[0], e.target.value])} /></label>
      </>}
      {zyst && <>
        <h3 className="tubeHead full">Tube requirements</h3>
        <ZystTubeFields tube={tube} prefix="inquiry-tube" />
        <ZystTubeFeedback tube={tube} limits={zyst.limits} id="tubeFeedback" />
        <label>Wall thickness (mm)<input name="wall" inputMode="decimal" maxLength={15} placeholder="Tube wall" /></label>
        <label>Stock length (mm)<input name="tubeLength" inputMode="decimal" maxLength={15} placeholder="Full tube length" /></label>
        <label className="full">Tube grade<input name="tubeGrade" maxLength={100} placeholder="Tube material and grade" /></label>
      </>}
      {zyt && <>
        <ZytTubeFields tube={zytTube} change={setZytTube} prefix="inquiry-tube" />
        <label>Wall thickness (mm)<input name="wall" inputMode="decimal" maxLength={15} placeholder="Tube wall" /></label>
        <label>Stock length (mm)<input name="tubeLength" inputMode="decimal" maxLength={15} placeholder="Full tube length" /></label>
        <label>Batch size (pcs)<input name="batch" inputMode="numeric" maxLength={15} placeholder="Quantity" /></label>
        <label className="full">Tube grade<input name="tubeGrade" maxLength={100} placeholder="Tube material and grade" /></label>
      </>}
      <label className="full">Part requirements<textarea name="requirement" maxLength={4000} placeholder="Batch quantity, critical tolerances and edge finish" /></label>
      <label>Your name *<input name="name" required autoComplete="name" maxLength={160} /></label>
      <label>Work email *<input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
      <label className="sr-only" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <div className="full send"><button type="submit" className="btn green" disabled={sending}>{sending ? "Sending…" : zyst || zyt ? "Review inquiry" : "Send inquiry"} <ArrowRight className="icon" /></button><button id="clearForm" type="reset">Reset</button></div>
      <small className="full privacy">See how ZYRON handles your information in our <a href="/privacy">Privacy Policy</a>.</small>
      {status && <p className={`full ${status.error ? "error" : ""}`} role={status.error ? "alert" : "status"}>{status.message}</p>}
    </form>
    {(zyst || zyt) && <dialog ref={summary} aria-labelledby="zyst-review-title" onClose={() => setReview(null)}>
      <div className="review-info">
        <button type="button" className="circle close" aria-label="Close inquiry summary" onClick={() => setReview(null)}><X className="icon" /></button>
        <h3 id="zyst-review-title">Inquiry brief</h3>
        {review && <>
          <pre>{review.requirement}</pre>
          <button type="button" className="btn dark" onClick={async () => {
            try { await navigator.clipboard.writeText(review.requirement); setStatus({ message: "Inquiry copied." }); }
            catch { setStatus({ message: "You can select and copy the inquiry text above.", error: true }); }
          }}>Copy inquiry</button>
          {!preview && <button type="button" className="btn green" disabled={sending} onClick={() => void send(review.requirement, review.fields)}>{sending ? "Sending…" : "Send inquiry"}</button>}
          {preview && <p>CMS preview. Open the public product page to send an inquiry.</p>}
          {status && <p role={status.error ? "alert" : "status"}>{status.message}</p>}
        </>}
      </div>
    </dialog>}
  </div></section>;
}
