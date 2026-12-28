import { useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useInquiryTracking } from "@/components/analytics/useInquiryTracking";
import { findZysFits, parseZysDimension, zysArea, zysNumber } from "@/lib/product-detail/zys-content";
import { ZYS_SLUG, type ZysContent, type ZysModel } from "@/lib/product-detail/zys-schema";

const intents = ["Machine quotation", "Test cut request", "Configuration review"] as const;
export type ZysIntent = (typeof intents)[number];

export function ZysQuote({ content, model, selectModel, size, setSize, intent, setIntent, chosen, sample, clearSample, clearChoices, productId, productName, email, preview }: {
  content: ZysContent;
  model: ZysModel;
  selectModel(id: ZysModel["id"]): void;
  size: [string, string];
  setSize(size: [string, string]): void;
  intent: ZysIntent;
  setIntent(value: ZysIntent): void;
  chosen: string[];
  sample: ZysContent["samples"][number] | null;
  clearSample(): void;
  clearChoices(): void;
  productId: string;
  productName: string;
  email: string;
  preview?: boolean;
}) {
  const tracking = useInquiryTracking("zys-request-a-quote", ZYS_SLUG);
  const [status, setStatus] = useState<{ message: string; error?: boolean } | null>(null);
  const [sending, setSending] = useState(false);
  const length = parseZysDimension(size[0]);
  const width = parseZysDimension(size[1]);
  const hasDimensions = length !== null && width !== null;
  const invalidSize = size.some((value) => !!value.trim()) && !hasDimensions;
  const fits = hasDimensions && findZysFits([model], length, width).length > 0;
  const scale = hasDimensions ? Math.min(210 / length, 90 / width) : 1;
  const outlineWidth = hasDimensions ? length * scale : 210;
  const outlineHeight = hasDimensions ? width * scale : 90;
  const copy = content.copy["request-a-quote"];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    if (invalidSize) {
      setStatus({ message: "Enter both sheet dimensions as positive numbers, or leave both fields empty.", error: true });
      return;
    }
    if (preview) {
      setStatus({ message: "CMS preview. Open the public product page to send an inquiry." });
      return;
    }
    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (key: string) => String(data.get(key) ?? "").trim();
    const requirement = [
      `Request type: ${intent}`, `Machine model: ${model.id} (${zysArea(model)})`,
      read("power") && `Preferred laser power: ${read("power")}`,
      read("grade") && `Material: ${read("grade")}`,
      read("thickness") && `Thickness: ${read("thickness")} mm`,
      hasDimensions && `Sheet dimensions: ${length} × ${width} mm`,
      sample && `Test-cut reference: ${sample.id} · ${sample.title}\nInspect: ${sample.description}`,
      chosen.length > 0 && `Configuration for review: ${chosen.join(", ")}`,
      read("requirement") && `Part requirements: ${read("requirement")}`,
    ].filter(Boolean).join("\n");

    setSending(true);
    setStatus(null);
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: read("name"), email: read("email"), website: read("website"),
          productId, productSlug: ZYS_SLUG, productName, productInterest: productName,
          modelSeries: "ZYS", material: read("grade"), thicknessRange: read("thickness"),
          workingLength: size[0], sourcePage: `/products/${ZYS_SLUG}`, requirement,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Inquiry could not be sent.");
      tracking.trackSuccessfulSubmit(read("website"));
      form.reset();
      setStatus({ message: result.message || "Your inquiry has been received." });
    } catch (error) {
      setStatus({ error: true, message: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setSending(false);
    }
  }

  return <section id="request-a-quote" className="night"><div className="wrap space quote">
    <div className="quoteIntro">
      <div className="tag">07 <i />{copy.eyebrow}</div><h2>{copy.title}<br />{model.id}</h2>
      <p>{copy.description}</p>
      {email && <a className="textlink" href={`mailto:${email}`}>{email}<ArrowUpRight className="icon" /></a>}
      <div className="jobPreview" id="sheet-check"><b>{model.id} &nbsp; / &nbsp; {zysArea(model)}</b>
        <svg viewBox="0 0 320 160" aria-label="Sheet proportions" role="img">
          <rect x={170 - outlineWidth / 2} y={69 - outlineHeight / 2} width={outlineWidth} height={outlineHeight} fill={fits ? "#354825" : "#31383b"} stroke={fits ? "#80C900" : "#798188"} strokeDasharray="4 4" />
          <g fontSize="12" fill="#d8dde0" textAnchor="middle"><text x="170" y="143">{hasDimensions ? `${zysNumber.format(length)} mm` : "Sheet length"}</text>
            <text transform="translate(25 69) rotate(-90)">{hasDimensions ? `${zysNumber.format(width)} mm` : "Sheet width"}</text></g>
        </svg>
        <p id="sizeFeedback" className={hasDimensions && !fits ? "warn" : ""} aria-live="polite">{hasDimensions ? fits ? `The sheet dimensions fit ${model.id}.` : `Check the working area for ${model.id}.` : "Enter stock dimensions to preview the sheet."}</p>
      </div>
    </div>
    <form id="inquiry" aria-label="ZYS inquiry" onSubmit={submit} onFocus={tracking.trackStart} onReset={() => {
      setSize(["", ""]);
      setIntent("Machine quotation");
      clearSample();
      clearChoices();
    }}>
      <label className="full">Request type<select name="intent" value={intent} onChange={(e) => { const next = intents.find((value) => value === e.target.value); if (next) setIntent(next); }}>{intents.map((value) => <option key={value}>{value}</option>)}</select></label>
      {chosen.length > 0 && <div className="selected full">{chosen.join(" + ")} <button type="button" onClick={clearChoices}>Clear configuration</button></div>}
      {sample && <div className="selected full">{sample.title} · {sample.id} <button type="button" onClick={clearSample}>Clear sample</button></div>}
      <label className="full">Machine model<select name="model" value={model.id} onChange={(e) => { const next = content.models.find(({ id }) => id === e.target.value); if (next) selectModel(next.id); }}>{content.models.map((entry) => <option key={entry.id} value={entry.id}>{entry.id} · {zysArea(entry)}</option>)}</select></label>
      <label className="full">Preferred laser power<select name="power"><option value="">Recommend a power for my parts</option>{content.power.map((watts) => <option key={watts}>{zysNumber.format(watts)} W</option>)}</select></label>
      <label>Material<input name="grade" maxLength={100} placeholder="Material and grade" /></label>
      <label>Thickness (mm)<input name="thickness" inputMode="decimal" maxLength={15} placeholder="Sheet thickness" /></label>
      <label>Sheet length (mm)<input name="lengthmm" inputMode="decimal" maxLength={15} placeholder="Full stock length" value={size[0]} onChange={(e) => setSize([e.target.value, size[1]])} /></label>
      <label>Sheet width (mm)<input name="widthmm" inputMode="decimal" maxLength={15} placeholder="Full stock width" value={size[1]} onChange={(e) => setSize([size[0], e.target.value])} /></label>
      <label className="full">Part requirements<textarea name="requirement" maxLength={4000} placeholder="Batch quantity, critical tolerances and edge finish" /></label>
      <label>Your name *<input name="name" required autoComplete="name" maxLength={160} /></label>
      <label>Work email *<input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
      <label className="sr-only" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <div className="full send"><button type="submit" className="btn green" disabled={sending}>{sending ? "Sending…" : "Send inquiry"} <ArrowRight className="icon" /></button><button id="clearForm" type="reset">Reset</button></div>
      <small className="full privacy">See how ZYRON handles your information in our <a href="/privacy">Privacy Policy</a>.</small>
      {status && <p className={`full ${status.error ? "error" : ""}`} role={status.error ? "alert" : "status"}>{status.message}</p>}
    </form>
  </div></section>;
}
