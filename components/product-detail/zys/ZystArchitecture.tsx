import { useState } from "react";
import type { ZystContent } from "@/lib/product-detail/zyst-schema";
import type { ZytContent } from "@/lib/product-detail/zyt-schema";
import { ZysImage } from "./ZysUi";

const positions = [{ left: "25.4%", top: "70.5%" }, { left: "59.5%", top: "55.9%" }, { left: "75.8%", top: "50.6%" }];

export function ZystArchitecture({ content }: { content: ZystContent | ZytContent }) {
  const [active, setActive] = useState(0);
  const zyt = "architecture" in content;
  const coordinates = zyt ? [{ left: "18%", top: "49.5%" }, { left: "66%", top: "62.7%" }, { left: "66.5%", top: "48%" }] : positions;
  return <div className="assembly">
    <div className="illustration"><div className="plane">
      <ZysImage {...(zyt ? content.architecture : content.views[0])} />
      {content.hotspots.map(({ title }, index) => <button key={index} type="button" className="spot" style={coordinates[index]}
        aria-label={title} aria-controls={`zyst-zone-${index}`} aria-pressed={active === index} onClick={() => setActive(index)}>0{index + 1}</button>)}
    </div></div>
    <div className="areas">
      {content.hotspots.map(({ title, description }, index) => <div key={index}>
        <button type="button" aria-expanded={active === index} aria-controls={`zyst-zone-${index}`} onClick={() => setActive(active === index ? -1 : index)}>
          <small aria-hidden="true">0{index + 1}</small>{title}<i aria-hidden="true" />
        </button>
        <p hidden={active !== index} id={`zyst-zone-${index}`}>{description}</p>
      </div>)}
    </div>
  </div>;
}
