import { ArrowDownToLine, ArrowUpRight } from "lucide-react";
import { parseZysDimension } from "@/lib/product-detail/zys-content";
import { zytSpecs, type ZytContent, type ZytModel } from "@/lib/product-detail/zyt-schema";
import { Pick, ZysHeading } from "./ZysUi";

export type ZytTube = { profile: string; size: string };
export const emptyZytTube: ZytTube = { profile: "Round", size: "" };

export function ZytTubeFields({ tube, change, prefix }: { tube: ZytTube; change(value: ZytTube): void; prefix: string }) {
  return <>
    <label>Profile<select id={prefix + "-profile"} value={tube.profile} onChange={(e) => change({ ...tube, profile: e.target.value })}>
      {["Round", "Square", "Rectangular", "Other"].map((profile) => <option key={profile}>{profile}</option>)}
    </select></label>
    <label>{tube.profile === "Round" ? "Outside diameter" : tube.profile === "Square" ? "Outer side length" : "Outer size"} (mm)
      <input id={prefix + "-size"} inputMode="decimal" maxLength={16} placeholder="Outer size" value={tube.size} onChange={(e) => change({ ...tube, size: e.target.value })} />
    </label>
  </>;
}

export function ZytSpecifications({ content, model, selectModel, tube, setTube, quote }: {
  content: ZytContent;
  model: ZytModel;
  selectModel(id: ZytModel["id"]): void;
  tube: ZytTube;
  setTube(value: ZytTube): void;
  quote(): void;
}) {
  const size = parseZysDimension(tube.size);
  const supportedProfile = tube.profile === "Round" || tube.profile === "Square";
  const fits = supportedProfile && size !== null ? content.models.filter((entry) => {
    const [min, max] = tube.profile === "Round" ? entry.roundDiameterMm : entry.squareSideMm;
    return min <= size && size <= max;
  }) : [];
  const widest = Math.max(...content.models.flatMap((entry) => [entry.roundDiameterMm[1], entry.squareSideMm[1]]));
  const rows = zytSpecs.map((row) => ({ ...row, values: content.models.map(row.value) }));
  const shared = rows.slice(7).filter((row) => new Set(row.values).size === 1);
  const distinct = rows.filter((row) => !shared.includes(row));
  return <section id="technical-specifications" className="night"><div className="wrap space">
    <ZysHeading index="02" copy={content.copy["technical-specifications"]} intro={false}>
      {content.dataSheet && <a className="btn ghost sheetDL" download href={content.dataSheet}>Series data sheet <ArrowDownToLine className="icon" /></a>}
    </ZysHeading>
    <p className="matrixIntro">{content.copy["technical-specifications"].description}</p>
    <table className="matrix zyt-matrix">
      <caption>Technical specifications for the four ZYT Series fiber tube laser cutting machines</caption>
      <thead><tr><th className="colfirst" scope="col">Model</th>{content.models.map((entry) => {
        const round = entry.roundDiameterMm[1] * 45 / widest;
        const square = entry.squareSideMm[1] * 45 / widest;
        return <th scope="col" key={entry.id}><button type="button" className="modelCell" aria-pressed={model.id === entry.id} onClick={() => selectModel(entry.id)}>
          <span className="cellName"><Pick />{entry.id}</span>
          <svg className="sizeArt" viewBox="0 0 130 52" aria-hidden="true">
            <path d="M8 26H122 M37 2V50 M93 2V50" stroke="currentColor" opacity=".25" strokeDasharray="3 3" />
            <circle cx="37" cy="26" r={round / 2} className="sheetFill" />
            <rect x={93 - square / 2} y={26 - square / 2} width={square} height={square} className="sheetFill" />
          </svg>
        </button></th>;
      })}</tr></thead>
      <tbody className="formatsBody">{distinct.map(({ label, values }) => <tr key={label}><th scope="row">{label}</th>{values.map((value, i) => <td key={content.models[i].id} className={content.models[i].id === model.id ? "inUse" : ""}>{value}</td>)}</tr>)}</tbody>
      {shared.length > 0 && <tbody className="commonBody">
        <tr className="commonHeading"><th scope="rowgroup" colSpan={5}>Shared specifications <span>All four models</span></th></tr>
        {shared.map(({ label, values }) => <tr key={label}><th scope="row">{label}</th><td colSpan={4}>{values[0]}</td></tr>)}
      </tbody>}
    </table>
    <div className="matrixFoot"><p>Confirm stock length separately from Y-axis travel.</p><a className="textlink" href="#request-a-quote" onClick={quote}>Quote {model.id}<ArrowUpRight className="icon" /></a></div>
    <div className="checkPanel" id="check-tube">
      <div className="checkDescription"><h3>Which models fit your tube?</h3><p>Check the outside diameter or side length. Confirm the stock length, weight and wall thickness separately.</p></div>
      <div><div className="fitFields"><ZytTubeFields tube={tube} change={setTube} prefix="quick-tube" />
        <button id="tubeReset" type="button" onClick={() => setTube(emptyZytTube)}>Clear</button>
      </div>
      <p id="tubeResult" aria-live="polite">{!supportedProfile ? "Send a drawing for a clamping and clearance review." : size === null ? tube.size ? "Enter a positive dimension in mm." : "" : fits.length ? "Select a model within the listed range." : "Outside the listed ranges. Ask for an application review."}</p>
      {fits.map((entry) => <button key={entry.id} type="button" className="match" aria-pressed={model.id === entry.id} onClick={() => selectModel(entry.id)}>{entry.id}</button>)}</div>
    </div>
  </div></section>;
}
