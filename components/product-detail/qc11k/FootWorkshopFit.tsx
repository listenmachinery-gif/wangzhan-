"use client";

import { useState, type FormEvent } from "react";
import { formatNumber, dimensionText, parseShearDimension } from "@/lib/product-detail/qc11k";
import type { FootShearModel, WorkshopSpace } from "@/lib/product-detail/q11-foot";
import type { ProductDetailPageContent } from "@/lib/product-detail/schema";

export function FootWorkshopFit({ copy, models, selected, space, onModel, onSpace }: {
  copy: NonNullable<ProductDetailPageContent["sections"]["workshop-fit"]>;
  models: FootShearModel[];
  selected?: FootShearModel;
  space?: WorkshopSpace;
  onModel(model: FootShearModel): void;
  onSpace(space?: WorkshopSpace): void;
}) {
  const [draft, setDraft] = useState({ length: "", depth: "" });
  const [invalid, setInvalid] = useState<keyof WorkshopSpace>();
  const model = selected ?? models[0];

  function checkSpace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const length = parseShearDimension(draft.length, true);
    const depth = parseShearDimension(draft.depth, true);
    if (length === null || depth === null) {
      const field = length === null ? "length" : "depth";
      setInvalid(field);
      onSpace(undefined);
      event.currentTarget.querySelector<HTMLInputElement>(`[name="workshop-${field}"]`)?.focus();
      return;
    }
    setInvalid(undefined);
    onSpace({ length, depth });
  }

  function result(gap: number) {
    if (gap === 0) return "0 mm · No allowance";
    return gap > 0 ? `${formatNumber(gap)} mm remaining` : `${formatNumber(Math.abs(gap))} mm short`;
  }

  return <section id="workshop-fit" className="qc-cool"><div className="qc-wrap qc-zone">
    <div className="qc-head">
      <div><p className="qc-overline"><span>04</span>{copy.eyebrow}</p><h2>{copy.title}</h2></div>
      <p>{copy.description}</p>
    </div>
    {model ? <div className="qc-workshop-grid">
      <Footprint model={model} />
      <div className="qc-workshop-controls">
        <p>Cutting width</p>
        <div className="qc-workshop-widths" role="group" aria-label="Workshop model cutting width">
          {models.map((row) => <button key={row.key} type="button" aria-pressed={model.key === row.key} onClick={() => onModel(row)}>{formatNumber(row.length)} mm</button>)}
        </div>
        <p>Overall dimensions (L × W × H)</p>
        <strong className="qc-workshop-size">{dimensionText(model)} mm</strong>
        <form className="qc-sheet-fit" aria-labelledby="qc-space-title" onSubmit={checkSpace} noValidate>
          <div className="qc-fit-heading"><h3 id="qc-space-title">{copy.calculatorTitle}</h3></div>
          <div className="qc-fit-fields">
            {(["length", "depth"] as const).map((field) => <label key={field}>{field === "length" ? "Length (mm)" : "Depth (mm)"}
              <input name={`workshop-${field}`} required inputMode="decimal" placeholder={field === "length" ? "2500" : "2000"} value={draft[field]}
                aria-invalid={invalid === field || undefined} onChange={(event) => {
                  setDraft({ ...draft, [field]: event.target.value });
                  setInvalid(undefined);
                  onSpace(undefined);
                }} />
            </label>)}
            <button type="submit" className="qc-btn qc-dark">Check space</button>
          </div>
          <div className="qc-space-result" role="status">
            {invalid ? `Enter a positive ${invalid} in mm.` : space ? <dl>
              <div><dt>Length allowance</dt><dd>{result(space.length - model.dimensions[0])}</dd></div>
              <div><dt>Depth allowance</dt><dd>{result(space.depth - model.dimensions[1])}</dd></div>
            </dl> : "Enter the floor area you have set aside for the shear."}
          </div>
          <p className="qc-workshop-note">{copy.note}</p>
        </form>
      </div>
    </div> : <p>Request verified dimensions before planning your installation.</p>}
  </div></section>;
}

function Footprint({ model }: { model: FootShearModel }) {
  const [length, width, height] = model.dimensions;
  const scale = Math.min(345 / length, 145 / width);
  const w = length * scale, h = width * scale;
  const x = 274 - w / 2, y = 147 - h / 2;
  const right = x + w, bottom = y + h;
  return <figure className="qc-footprint">
    <figcaption><strong>Machine footprint</strong><span>TOP VIEW / mm</span></figcaption>
    <svg viewBox="0 0 552 260" role="img" aria-label={`${model.modelId} footprint: ${length} mm long, ${width} mm wide, ${height} mm high`}>
      <defs><pattern id="q11-footprint-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
        <rect width="10" height="10" fill="#24343a" /><path d="M 0 0 V 10" stroke="#365058" />
      </pattern></defs>
      <rect x={x} y={y} width={w} height={h} fill="url(#q11-footprint-hatch)" stroke="#80C900" strokeWidth="2" />
      <path d={`M ${x} ${y - 10} v -37 M ${right} ${y - 10} v -37 M ${x - 8} ${y - 35} H ${right + 8} M ${x - 6} ${y - 29} l 12 -12 M ${right - 6} ${y - 29} l 12 -12 M ${right + 10} ${y} h 44 M ${right + 10} ${bottom} h 44 M ${right + 40} ${y - 6} V ${bottom + 6} M ${right + 34} ${y + 6} l 12 -12 M ${right + 34} ${bottom + 6} l 12 -12`} fill="none" stroke="#a8b9be" strokeWidth="1.4" />
      <text x="274" y={y - 48} textAnchor="middle">{formatNumber(length)} mm</text>
      <text x={right + 64} y="147" textAnchor="middle" transform={`rotate(-90 ${right + 64} 147)`}>{formatNumber(width)} mm</text>
      <text x="274" y="154" className="qc-footprint-model" textAnchor="middle">{model.modelId}</text>
      <text x="274" y={bottom + 29} textAnchor="middle">Operator side</text>
    </svg>
    <div className="qc-footprint-note"><span>Machine dimensions only</span><span>Height {formatNumber(height)} mm</span></div>
  </figure>;
}
