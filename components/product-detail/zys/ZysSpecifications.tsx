import { ArrowDownToLine, ArrowUpRight } from "lucide-react";
import { findZysFits, parseZysDimension, zysArea, zysNumber, zysSurfaceArea } from "@/lib/product-detail/zys-content";
import type { ZysContent, ZysModel } from "@/lib/product-detail/zys-schema";
import { ZysHeading, Pick } from "./ZysUi";

export function ZysSpecifications({
  content, model, selectModel, size, setSize, quote,
}: {
  content: ZysContent;
  model: ZysModel;
  selectModel(id: ZysModel["id"]): void;
  size: [string, string];
  setSize(size: [string, string]): void;
  quote(): void;
}) {
  const length = parseZysDimension(size[0]);
  const width = parseZysDimension(size[1]);
  const complete = size.every((value) => value.trim());
  const fits = length && width ? findZysFits(content.models, length, width) : [];
  const largest = Math.max(...content.models.map((m) => Math.max(m.width * 3, m.length)));
  const specs = [{ label: "Laser power options", value: content.power.map(zysNumber.format).join(" / ") + " W" }, ...content.specs];

  return <section id="technical-specifications" className="night"><div className="wrap space">
    <ZysHeading index="02" copy={content.copy["technical-specifications"]} intro={false}>
      {content.dataSheet && <a className="btn ghost sheetDL" download href={content.dataSheet}>Series data sheet <ArrowDownToLine className="icon" /></a>}
    </ZysHeading>
    <p className="matrixIntro">{content.copy["technical-specifications"].description}</p>
    <table className="matrix">
      <caption>Working area and technical specifications for all four ZYS Series fiber laser cutting machines</caption>
      <thead><tr><th scope="col" className="colfirst">Model</th>{content.models.map((entry) => {
        const w = entry.length * 192 / largest;
        const h = entry.width * 192 / largest;
        const x = (220 - w) / 2;
        const y = (92 - h) / 2;
        return <th key={entry.id} scope="col"><button type="button" className="modelCell" aria-label={`Select ${entry.id}, ${zysArea(entry)}`} aria-pressed={entry.id === model.id} onClick={() => selectModel(entry.id)}>
          <span className="cellName"><Pick />{entry.id}</span>
          <svg viewBox="0 0 220 92" aria-hidden="true" className="sizeArt">
            <defs><pattern id={`zys-grid-${entry.id}`} width="16" height="16" x={x} y={y} patternUnits="userSpaceOnUse"><path d="M0 16V0H16" fill="none" stroke="currentColor" opacity=".38" /></pattern></defs>
            <rect x={x} y={y} width={w} height={h} className="sheetFill" />
            <rect x={x} y={y} width={w} height={h} fill={`url(#zys-grid-${entry.id})`} />
            <path d="M106 46h8m-4-4v8" fill="none" stroke="currentColor" />
          </svg>
          <span className="compactSize">{zysArea(entry)}<em>{zysNumber.format(zysSurfaceArea(entry))} m²</em></span>
        </button></th>;
      })}</tr></thead>
      <tbody className="formatsBody">
        <tr><th scope="row">Working area</th>{content.models.map((entry) => <td key={entry.id} className={entry.id === model.id ? "inUse" : ""}>{zysArea(entry)}</td>)}</tr>
        <tr><th scope="row">Surface area</th>{content.models.map((entry) => <td key={entry.id} className={entry.id === model.id ? "inUse" : ""}>{zysNumber.format(zysSurfaceArea(entry))} m²</td>)}</tr>
      </tbody>
      <tbody className="commonBody">
        <tr className="commonHeading"><th colSpan={5} scope="rowgroup">Shared specifications <span>All four models</span></th></tr>
        {specs.map(({ label, value }, index) => <tr key={index}><th scope="row">{label}</th><td colSpan={4}>{value}</td></tr>)}
      </tbody>
    </table>
    <div className="matrixFoot">
      <p>Rapid traverse is travel between cuts. Cutting speed varies with the material, thickness, laser power and assist gas.</p>
      <a className="textlink" href="#request-a-quote" onClick={quote}>Quote {model.id}<ArrowUpRight className="icon" /></a>
    </div>
    <div className="checkPanel" id="check-sheet">
      <div className="checkDescription"><h3>Which table fits your sheet?</h3><p>Enter the full sheet dimensions. Allow for nesting margins and confirm the sheet load before ordering.</p></div>
      <div>
        <div className="fitFields">
          <label>Length (mm)<input inputMode="decimal" placeholder="Sheet length" maxLength={15} value={size[0]} onChange={(e) => setSize([e.target.value, size[1]])} aria-invalid={!!size[0] && length === null} /></label>
          <label>Width (mm)<input inputMode="decimal" placeholder="Sheet width" maxLength={15} value={size[1]} onChange={(e) => setSize([size[0], e.target.value])} aria-invalid={!!size[1] && width === null} /></label>
          <button id="fitReset" type="button" onClick={() => setSize(["", ""])}>Clear</button>
        </div>
        <p id="fitReply" className={complete && !fits.length ? "warning" : ""} aria-live="polite">{complete ? !length || !width ? "Enter valid positive dimensions in millimeters." : fits.length ? `This sheet fits ${fits[0].id}. Select a matching model below.` : "This sheet exceeds all four working areas. Ask about pre-cut stock or a larger table." : ""}</p>
        <div id="matchButtons">{fits.map((entry) => <button key={entry.id} type="button" className="match" aria-pressed={entry.id === model.id} onClick={() => selectModel(entry.id)}>{entry.id}</button>)}</div>
      </div>
    </div>
  </div></section>;
}
