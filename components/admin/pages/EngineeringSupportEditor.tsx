"use client";

import { ArrowDown, ArrowUp, RotateCcw } from "lucide-react";

import {
  DEFAULT_ENGINEERING_SUPPORT_CONTENT,
  normalizeEngineeringSupportContent,
  type EngineeringSupportContent,
} from "@/lib/engineering-support/config";

type Props = { content: EngineeringSupportContent; onChange(content: EngineeringSupportContent): void };

const inputClass = "mt-1 h-10 w-full rounded-admin-sm border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-[#76B900] focus:ring-2 focus:ring-[#76B900]/20";
const textareaClass = "mt-1 min-h-24 w-full rounded-admin-sm border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#76B900] focus:ring-2 focus:ring-[#76B900]/20";

export function EngineeringSupportEditor({ content, onChange }: Props) {
  function update<K extends keyof EngineeringSupportContent>(key: K, value: EngineeringSupportContent[K]) {
    onChange(normalizeEngineeringSupportContent({ ...content, [key]: value }));
  }
  function updateService(index: number, changes: Partial<EngineeringSupportContent["services"][number]>) {
    update("services", content.services.map((service, serviceIndex) => serviceIndex === index ? { ...service, ...changes } : service));
  }
  function moveService(index: number, offset: -1 | 1) {
    const target = index + offset;
    if (target < 0 || target >= content.services.length) return;
    const services = [...content.services];
    [services[index], services[target]] = [services[target], services[index]];
    update("services", services.map((service, order) => ({ ...service, order })));
  }
  function updateAppearance<K extends keyof EngineeringSupportContent["appearance"]>(key: K, value: EngineeringSupportContent["appearance"][K]) {
    update("appearance", { ...content.appearance, [key]: value });
  }

  return (
    <div className="space-y-6" data-engineering-support-editor>
      <div className="flex items-center justify-between gap-4">
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={content.enabled} onChange={(event) => update("enabled", event.target.checked)} />Enable Engineering &amp; Support module</label>
        <button type="button" onClick={() => onChange(structuredClone(DEFAULT_ENGINEERING_SUPPORT_CONTENT))} className="inline-flex items-center gap-2 rounded-admin-sm border px-3 py-2 text-xs font-semibold"><RotateCcw size={14} />Restore defaults</button>
      </div>
      <section className="grid gap-4 rounded-admin border border-neutral-200 bg-neutral-50 p-4 md:grid-cols-2">
        <label className="text-xs font-semibold">Section number<input className={inputClass} value={content.sectionNumber} onChange={(event) => update("sectionNumber", event.target.value)} /></label>
        <label className="text-xs font-semibold">Module eyebrow<input className={inputClass} value={content.eyebrow} onChange={(event) => update("eyebrow", event.target.value)} /></label>
        <label className="text-xs font-semibold md:col-span-2">Module heading<input aria-label="Module heading" className={inputClass} value={content.heading} onChange={(event) => update("heading", event.target.value)} /></label>
        <label className="text-xs font-semibold md:col-span-2">Module subtitle<textarea className={textareaClass} value={content.subtitle} onChange={(event) => update("subtitle", event.target.value)} /></label>
      </section>
      <section className="space-y-4">
        <h3 className="text-sm font-bold">Service columns</h3>
        {content.services.map((service, index) => (
          <article key={service.id} className="space-y-3 rounded-admin border border-neutral-200 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={service.enabled} onChange={(event) => updateService(index, { enabled: event.target.checked })} />Show service {index + 1}</label>
              <div className="flex gap-1"><button type="button" aria-label={`Move service ${index + 1} up`} disabled={index === 0} onClick={() => moveService(index, -1)} className="rounded border p-2 disabled:opacity-30"><ArrowUp size={14} /></button><button type="button" aria-label={`Move service ${index + 1} down`} disabled={index === content.services.length - 1} onClick={() => moveService(index, 1)} className="rounded border p-2 disabled:opacity-30"><ArrowDown size={14} /></button></div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="text-xs font-semibold">Icon<select aria-label={`Service ${index + 1} icon`} className={inputClass} value={service.icon} onChange={(event) => updateService(index, { icon: event.target.value as typeof service.icon })}><option value="shield-check">Shield check</option><option value="layers">Layers</option><option value="headset">Headset</option><option value="settings">Settings</option></select></label>
              <label className="text-xs font-semibold">Title<input aria-label={`Service ${index + 1} title`} className={inputClass} value={service.title} onChange={(event) => updateService(index, { title: event.target.value })} /></label>
              <label className="text-xs font-semibold md:col-span-2">Description<textarea className={textareaClass} value={service.description} onChange={(event) => updateService(index, { description: event.target.value })} /></label>
              <label className="text-xs font-semibold md:col-span-2">Bullet points — one per line<textarea className={textareaClass} value={service.bullets.join("\n")} onChange={(event) => updateService(index, { bullets: event.target.value.split("\n").map((item) => item.trim()).filter(Boolean) })} /></label>
            </div>
          </article>
        ))}
      </section>
      <details className="rounded-admin border border-neutral-200 bg-white p-4">
        <summary className="cursor-pointer text-sm font-bold">Appearance settings</summary>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {(["backgroundColor", "textColor", "mutedTextColor", "accentColor", "dividerColor", "waveColor"] as const).map((key) => <label key={key} className="text-xs font-semibold">{key}<input type="color" className={`${inputClass} p-1`} value={content.appearance[key]} onChange={(event) => updateAppearance(key, event.target.value)} /></label>)}
          {(["maxWidth", "paddingY", "eyebrowSize", "titleSize", "subtitleSize", "serviceTitleSize", "bodySize", "iconSize"] as const).map((key) => <label key={key} className="text-xs font-semibold">{key}<input type="number" className={inputClass} value={content.appearance[key]} onChange={(event) => updateAppearance(key, event.target.valueAsNumber)} /></label>)}
        </div>
      </details>
    </div>
  );
}
