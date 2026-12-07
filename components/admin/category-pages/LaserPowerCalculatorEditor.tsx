"use client";

import { Plus, Trash2 } from "lucide-react";

import type {
  CategoryShearingSelectorContent,
  LaserPowerCalculatorContent,
} from "@/lib/category-page/types";

type ProcessRecord = LaserPowerCalculatorContent["processRecords"][number];
type Material = LaserPowerCalculatorContent["materials"][number];
type Gas = Material["allowedGases"][number];

const fieldClass = "mt-1 h-9 w-full rounded border border-neutral-300 bg-white px-2 text-sm font-normal";
const areaClass = "mt-1 w-full rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm font-normal";

function TextField({ label, value, multiline = false, onChange }: {
  label: string;
  value: string;
  multiline?: boolean;
  onChange(value: string): void;
}) {
  return <label className="block text-xs font-semibold">{label}{multiline
    ? <textarea value={value} rows={3} onChange={(event) => onChange(event.target.value)} className={areaClass} />
    : <input value={value} onChange={(event) => onChange(event.target.value)} className={fieldClass} />}</label>;
}

function NumberField({ label, value, nullable = false, onChange }: {
  label: string;
  value: number | null;
  nullable?: boolean;
  onChange(value: number | null): void;
}) {
  return <label className="block text-xs font-semibold">{label}<input
    type="number"
    step="any"
    value={value ?? ""}
    onChange={(event) => onChange(event.target.value === "" && nullable ? null : event.target.valueAsNumber)}
    className={fieldClass}
  /></label>;
}

function newProcessRecord(config: LaserPowerCalculatorContent): ProcessRecord {
  return {
    id: `process-${Date.now()}`,
    enabled: true,
    material: config.defaultMaterial,
    materialGrade: null,
    thicknessMm: config.defaultThicknessMm,
    assistGas: config.defaultAssistGas,
    performance: config.defaultPerformance,
    laserPowerKw: config.availablePowersKw[0],
    speedMin: null,
    speedMax: null,
    pressureMin: null,
    pressureMax: null,
    nozzleDiameter: null,
    nozzleType: null,
    focusMin: null,
    focusMax: null,
    focusReference: null,
    cuttingHeightMin: null,
    cuttingHeightMax: null,
    laserSource: config.activeLaserSource,
    cuttingHead: config.activeCuttingHead,
    sourceName: "New unverified process record",
    sourceUrl: null,
    verificationStatus: "unverified",
    lastVerifiedAt: null,
  };
}

export function LaserPowerCalculatorEditor({ content, onChange }: {
  content: CategoryShearingSelectorContent;
  onChange(content: Record<string, unknown>): void;
}) {
  const config = content.laserCalculator;
  if (!config) return null;

  const updateConfig = (next: LaserPowerCalculatorContent) => onChange({ ...content, laserCalculator: next });
  const patchConfig = (patch: Partial<LaserPowerCalculatorContent>) => updateConfig({ ...config, ...patch });
  const updateMaterial = (index: number, patch: Partial<Material>) => patchConfig({
    materials: config.materials.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item),
  });
  const updateRecord = (index: number, patch: Partial<ProcessRecord>) => patchConfig({
    processRecords: config.processRecords.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item),
  });

  return (
    <div className="space-y-5" data-laser-power-calculator-editor>
      <fieldset className="space-y-3 rounded-lg border border-neutral-200 p-4">
        <legend className="px-1 text-sm font-semibold">模块设置</legend>
        <label className="flex items-center gap-2 text-xs font-semibold"><input
          type="checkbox"
          checked={content.enabled}
          onChange={(event) => onChange({ ...content, enabled: event.target.checked })}
        />显示模块</label>
        <TextField label="顶部小标题" value={content.eyebrow} onChange={(eyebrow) => onChange({ ...content, eyebrow })} />
        <TextField label="模块标题" value={content.title} onChange={(title) => onChange({ ...content, title })} />
        <TextField label="说明文字" value={content.description} multiline onChange={(description) => onChange({ ...content, description })} />
        <TextField label="导航名称" value={content.navigationLabel} onChange={(navigationLabel) => onChange({ ...content, navigationLabel })} />
      </fieldset>

      <fieldset className="space-y-3 rounded-lg border border-neutral-200 p-4">
        <legend className="px-1 text-sm font-semibold">默认输入与当前硬件</legend>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="block text-xs font-semibold">默认材料<select value={config.defaultMaterial} onChange={(event) => patchConfig({ defaultMaterial: event.target.value })} className={fieldClass}>{config.materials.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <NumberField label="默认厚度（mm）" value={config.defaultThicknessMm} onChange={(defaultThicknessMm) => defaultThicknessMm !== null && patchConfig({ defaultThicknessMm })} />
          <label className="block text-xs font-semibold">默认气体<select value={config.defaultAssistGas} onChange={(event) => patchConfig({ defaultAssistGas: event.target.value as Gas })} className={fieldClass}><option value="oxygen">Oxygen</option><option value="nitrogen">Nitrogen</option><option value="air">Air</option></select></label>
          <label className="block text-xs font-semibold">默认优先级<select value={config.defaultPerformance} onChange={(event) => patchConfig({ defaultPerformance: event.target.value as LaserPowerCalculatorContent["defaultPerformance"] })} className={fieldClass}><option value="economy">Economy</option><option value="balanced">Balanced</option><option value="high">High Performance</option></select></label>
          <TextField label="当前激光源（留空表示未配置）" value={config.activeLaserSource ?? ""} onChange={(activeLaserSource) => patchConfig({ activeLaserSource: activeLaserSource || null })} />
          <TextField label="当前切割头（留空表示未配置）" value={config.activeCuttingHead ?? ""} onChange={(activeCuttingHead) => patchConfig({ activeCuttingHead: activeCuttingHead || null })} />
          <label className="block text-xs font-semibold">当前喷嘴类型<select value={config.activeNozzleType ?? ""} onChange={(event) => patchConfig({ activeNozzleType: event.target.value ? event.target.value as "single" | "double" : null })} className={fieldClass}><option value="">未配置</option><option value="single">Single</option><option value="double">Double</option></select></label>
          <label className="block text-xs font-semibold">可用功率（kW，逗号分隔）<input
            value={config.availablePowersKw.join(", ")}
            onChange={(event) => patchConfig({ availablePowersKw: event.target.value.split(",").map(Number).filter((value) => Number.isFinite(value) && value > 0) })}
            className={fieldClass}
          /></label>
        </div>
      </fieldset>

      <fieldset className="space-y-3 rounded-lg border border-neutral-200 p-4">
        <legend className="px-1 text-sm font-semibold">材料与可用气体</legend>
        {config.materials.map((material, index) => <div key={material.id} className="grid gap-3 rounded border bg-neutral-50 p-3 md:grid-cols-[1fr_1fr_2fr]">
          <TextField label="材料 ID" value={material.id} onChange={(id) => updateMaterial(index, { id })} />
          <TextField label="材料名称" value={material.name} onChange={(name) => updateMaterial(index, { name })} />
          <div>
            <label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={material.enabled} onChange={(event) => updateMaterial(index, { enabled: event.target.checked })} />启用材料</label>
            <div className="mt-3 flex flex-wrap gap-4">{(["oxygen", "nitrogen", "air"] as Gas[]).map((gas) => <label key={gas} className="flex items-center gap-1.5 text-xs"><input
              type="checkbox"
              checked={material.allowedGases.includes(gas)}
              onChange={(event) => updateMaterial(index, { allowedGases: event.target.checked ? [...material.allowedGases, gas] : material.allowedGases.filter((item) => item !== gas) })}
            />{gas}</label>)}</div>
          </div>
        </div>)}
      </fieldset>

      <fieldset className="space-y-3 rounded-lg border border-neutral-200 p-4">
        <legend className="px-1 text-sm font-semibold">激光功率参考表</legend>
        <p className="text-xs leading-5 text-neutral-600">参考表仅用于初步功率筛选，不提供速度、气压、喷嘴、焦点或切割高度。</p>
        <div className="overflow-x-auto"><table className="min-w-[720px] text-left text-xs"><thead><tr><th className="p-2">功率 kW</th>{config.materials.map((material) => <th key={material.id} className="p-2">{material.name} / mm</th>)}</tr></thead><tbody>{config.referenceTable.map((row, rowIndex) => <tr key={`${row.laserPowerKw}-${rowIndex}`} className="border-t"><td className="p-2"><input type="number" step="any" value={row.laserPowerKw} onChange={(event) => patchConfig({ referenceTable: config.referenceTable.map((item, index) => index === rowIndex ? { ...item, laserPowerKw: event.target.valueAsNumber } : item) })} className="h-8 w-20 rounded border px-2" /></td>{config.materials.map((material) => <td key={material.id} className="p-2"><input type="number" step="any" value={row.maxThicknessByMaterial[material.id] ?? ""} onChange={(event) => patchConfig({ referenceTable: config.referenceTable.map((item, index) => index === rowIndex ? { ...item, maxThicknessByMaterial: { ...item.maxThicknessByMaterial, [material.id]: event.target.valueAsNumber } } : item) })} className="h-8 w-24 rounded border px-2" /></td>)}</tr>)}</tbody></table></div>
        <div className="grid gap-3 md:grid-cols-3">
          <TextField label="参考来源名称" value={config.referenceSourceName} onChange={(referenceSourceName) => patchConfig({ referenceSourceName })} />
          <TextField label="参考来源链接" value={config.referenceSourceUrl} onChange={(referenceSourceUrl) => patchConfig({ referenceSourceUrl })} />
          <TextField label="最后复核日期" value={config.referenceLastReviewedAt} onChange={(referenceLastReviewedAt) => patchConfig({ referenceLastReviewedAt })} />
        </div>
      </fieldset>

      <fieldset className="space-y-3 rounded-lg border border-neutral-200 p-4">
        <legend className="px-1 text-sm font-semibold">完整工艺记录（当前 {config.processRecords.length} 条）</legend>
        <p className="text-xs leading-5 text-neutral-600">只有启用且状态为 verified，并与材料、厚度、气体、功率、优先级及当前硬件完全匹配的记录，才会向前台提供完整参数。</p>
        {config.processRecords.map((record, index) => <details key={record.id} className="rounded border bg-neutral-50 p-3" open={config.processRecords.length === 1}>
          <summary className="cursor-pointer text-xs font-semibold">{record.id} · {record.verificationStatus}</summary>
          <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            <TextField label="记录 ID" value={record.id} onChange={(id) => updateRecord(index, { id })} />
            <label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={record.enabled} onChange={(event) => updateRecord(index, { enabled: event.target.checked })} />启用记录</label>
            <label className="block text-xs font-semibold">验证状态<select value={record.verificationStatus} onChange={(event) => updateRecord(index, { verificationStatus: event.target.value as ProcessRecord["verificationStatus"] })} className={fieldClass}><option value="unverified">unverified</option><option value="observed">observed</option><option value="published">published</option><option value="verified">verified</option></select></label>
            <label className="block text-xs font-semibold">材料<select value={record.material} onChange={(event) => updateRecord(index, { material: event.target.value })} className={fieldClass}>{config.materials.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <TextField label="材料牌号" value={record.materialGrade ?? ""} onChange={(materialGrade) => updateRecord(index, { materialGrade: materialGrade || null })} />
            <NumberField label="厚度 mm" value={record.thicknessMm} onChange={(thicknessMm) => thicknessMm !== null && updateRecord(index, { thicknessMm })} />
            <label className="block text-xs font-semibold">气体<select value={record.assistGas} onChange={(event) => updateRecord(index, { assistGas: event.target.value as Gas })} className={fieldClass}><option value="oxygen">oxygen</option><option value="nitrogen">nitrogen</option><option value="air">air</option></select></label>
            <label className="block text-xs font-semibold">性能优先级<select value={record.performance} onChange={(event) => updateRecord(index, { performance: event.target.value as ProcessRecord["performance"] })} className={fieldClass}><option value="economy">economy</option><option value="balanced">balanced</option><option value="high">high</option></select></label>
            <NumberField label="功率 kW" value={record.laserPowerKw} onChange={(laserPowerKw) => laserPowerKw !== null && updateRecord(index, { laserPowerKw })} />
            <NumberField label="速度最小 m/min" value={record.speedMin} nullable onChange={(speedMin) => updateRecord(index, { speedMin })} />
            <NumberField label="速度最大 m/min" value={record.speedMax} nullable onChange={(speedMax) => updateRecord(index, { speedMax })} />
            <NumberField label="气压最小 bar" value={record.pressureMin} nullable onChange={(pressureMin) => updateRecord(index, { pressureMin })} />
            <NumberField label="气压最大 bar" value={record.pressureMax} nullable onChange={(pressureMax) => updateRecord(index, { pressureMax })} />
            <NumberField label="喷嘴直径 mm" value={record.nozzleDiameter} nullable onChange={(nozzleDiameter) => updateRecord(index, { nozzleDiameter })} />
            <label className="block text-xs font-semibold">喷嘴类型<select value={record.nozzleType ?? ""} onChange={(event) => updateRecord(index, { nozzleType: event.target.value ? event.target.value as "single" | "double" : null })} className={fieldClass}><option value="">Data unavailable</option><option value="single">single</option><option value="double">double</option></select></label>
            <NumberField label="焦点最小 mm" value={record.focusMin} nullable onChange={(focusMin) => updateRecord(index, { focusMin })} />
            <NumberField label="焦点最大 mm" value={record.focusMax} nullable onChange={(focusMax) => updateRecord(index, { focusMax })} />
            <TextField label="焦点参照基准" value={record.focusReference ?? ""} onChange={(focusReference) => updateRecord(index, { focusReference: focusReference || null })} />
            <NumberField label="切割高度最小 mm" value={record.cuttingHeightMin} nullable onChange={(cuttingHeightMin) => updateRecord(index, { cuttingHeightMin })} />
            <NumberField label="切割高度最大 mm" value={record.cuttingHeightMax} nullable onChange={(cuttingHeightMax) => updateRecord(index, { cuttingHeightMax })} />
            <TextField label="激光源" value={record.laserSource ?? ""} onChange={(laserSource) => updateRecord(index, { laserSource: laserSource || null })} />
            <TextField label="切割头" value={record.cuttingHead ?? ""} onChange={(cuttingHead) => updateRecord(index, { cuttingHead: cuttingHead || null })} />
            <TextField label="来源名称" value={record.sourceName} onChange={(sourceName) => updateRecord(index, { sourceName })} />
            <TextField label="来源链接" value={record.sourceUrl ?? ""} onChange={(sourceUrl) => updateRecord(index, { sourceUrl: sourceUrl || null })} />
            <TextField label="最后验证日期" value={record.lastVerifiedAt ?? ""} onChange={(lastVerifiedAt) => updateRecord(index, { lastVerifiedAt: lastVerifiedAt || null })} />
          </div>
          <button type="button" onClick={() => patchConfig({ processRecords: config.processRecords.filter((_, itemIndex) => itemIndex !== index) })} className="mt-4 inline-flex items-center gap-2 rounded border border-red-200 px-3 py-2 text-xs font-semibold text-red-700"><Trash2 size={14} />删除记录</button>
        </details>)}
        <button type="button" aria-label="添加工艺记录" onClick={() => patchConfig({ processRecords: [...config.processRecords, newProcessRecord(config)] })} className="inline-flex w-full items-center justify-center gap-2 rounded border border-dashed px-3 py-2 text-xs font-semibold"><Plus size={14} />添加工艺记录</button>
      </fieldset>
    </div>
  );
}
