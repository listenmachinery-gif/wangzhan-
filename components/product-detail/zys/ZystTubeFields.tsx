import { zystTubeCheck } from "@/lib/product-detail/zys-content";
import { readTubeProfile, type TubeValues, type ZystContent } from "@/lib/product-detail/zyst-schema";

export type TubeControls = { value: TubeValues; change(value: TubeValues): void };

export function ZystTubeFields({ tube, prefix }: { tube: TubeControls; prefix: string }) {
  const { value, change } = tube;
  return <>
    <label htmlFor={`${prefix}-profile`}>Profile<select id={`${prefix}-profile`} value={value.profile} onChange={(e) => change({ ...value, profile: readTubeProfile(e.target.value) })}>
      <option value="">Choose shape</option><option>Round</option><option>Square</option>
    </select></label>
    <label htmlFor={`${prefix}-size`}>{value.profile === "Round" ? "Outside diameter" : value.profile === "Square" ? "Outer side length" : "Outer size"} (mm)
      <input id={`${prefix}-size`} inputMode="decimal" maxLength={15} placeholder="Outer size" value={value.size} onChange={(e) => change({ ...value, size: e.target.value })} />
    </label>
  </>;
}

export function ZystTubeFeedback({ tube, limits, id }: { tube: TubeControls; limits: ZystContent["limits"]; id: string }) {
  const check = zystTubeCheck(tube.value, limits);
  return <p id={id} className={check.outside ? "alertSize" : ""} aria-live="polite">{check.message}</p>;
}
