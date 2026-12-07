"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2 } from "lucide-react";
import { MediaAssetPicker } from "@/components/admin/pages/MediaAssetPicker";
import { categoryProductSeriesContentSchema } from "@/lib/category-page/schemas";
import type { z } from "zod";

type Content = z.infer<typeof categoryProductSeriesContentSchema>;
type Item = Content["manualItems"][number];

function stamp(item: Item, patch: Partial<Item>): Item {
  return { ...item, ...patch, updatedAt: new Date().toISOString() };
}

function renumber(items: Item[]) {
  return items.map((item, index) => stamp(item, { order: index + 1 }));
}

function TextField({ label, value, onChange, multiline = false }: { label: string; value: string; onChange(value: string): void; multiline?: boolean }) {
  return <label className="block text-xs font-semibold text-neutral-700">{label}{multiline
    ? <textarea value={value} rows={4} onChange={(event) => onChange(event.target.value)} className="mt-1.5 w-full rounded border border-neutral-300 px-3 py-2 font-normal" />
    : <input value={value} onChange={(event) => onChange(event.target.value)} className="mt-1.5 h-10 w-full rounded border border-neutral-300 px-3 font-normal" />}</label>;
}

export function LaserProductRangeEditor({ content, onChange }: { content: Content; onChange(content: Content): void }) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const updateItem = (index: number, patch: Partial<Item>) => onChange({ ...content, manualItems: content.manualItems.map((item, itemIndex) => itemIndex === index ? stamp(item, patch) : item) });
  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= content.manualItems.length || from === to) return;
    const next = [...content.manualItems];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange({ ...content, manualItems: renumber(next) });
  };
  const addItem = () => {
    const sequence = content.manualItems.length + 1;
    onChange({ ...content, manualItems: [...content.manualItems, {
      id: `laser-product-${Date.now()}`, productId: "", enabled: true, order: sequence,
      model: "", label: "Fiber Laser Cutting", name: "New Laser Cutting Machine", subtitle: "", description: "",
      image: "", imageAlt: "New laser cutting machine", imageTitle: "", videoUrl: "", highlights: [], href: "",
      quoteLabel: "Request a Quote", detailsLabel: "View Details", updatedAt: new Date().toISOString(),
    }] });
  };
  return <div className="space-y-5" data-laser-product-range-editor>
    <fieldset className="space-y-4 rounded-lg border border-neutral-200 p-4">
      <legend className="px-1 text-sm font-semibold">PRODUCT RANGE 模块设置</legend>
      <label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={content.enabled} onChange={(event) => onChange({ ...content, enabled: event.target.checked })} />显示模块</label>
      <div className="grid gap-4 md:grid-cols-2">
        <TextField label="顶部小标题" value={content.eyebrow} onChange={(eyebrow) => onChange({ ...content, eyebrow })} />
        <TextField label="模块标题" value={content.title} onChange={(title) => onChange({ ...content, title })} />
      </div>
      <TextField label="说明文字" value={content.description} multiline onChange={(description) => onChange({ ...content, description })} />
      <div className="grid gap-4 md:grid-cols-3">
        <label className="text-xs font-semibold">排版预设<select value={content.layout} onChange={(event) => onChange({ ...content, layout: event.target.value as Content["layout"] })} className="mt-1.5 h-10 w-full rounded border bg-white px-3 font-normal"><option value="LASER_EDITORIAL">激光产品横向展示</option><option value="GRID">网格卡片</option><option value="SHOWCASE">横向滑动</option><option value="STACKED_GLASS">透明玻璃</option></select></label>
        <label className="text-xs font-semibold">项目间距<select value={content.itemSpacing} onChange={(event) => onChange({ ...content, itemSpacing: event.target.value as Content["itemSpacing"] })} className="mt-1.5 h-10 w-full rounded border bg-white px-3 font-normal"><option value="COMPACT">紧凑</option><option value="BALANCED">标准</option><option value="RELAXED">宽松</option></select></label>
        <label className="text-xs font-semibold">图片位置<select value={content.imagePlacement} onChange={(event) => onChange({ ...content, imagePlacement: event.target.value as Content["imagePlacement"] })} className="mt-1.5 h-10 w-full rounded border bg-white px-3 font-normal"><option value="LEFT">全部左侧</option><option value="ALTERNATING">左右交替</option></select></label>
      </div>
      <div className="grid gap-4 md:grid-cols-2"><TextField label="默认询盘按钮" value={content.quoteLabel} onChange={(quoteLabel) => onChange({ ...content, quoteLabel })} /><TextField label="默认详情按钮" value={content.detailsLabel} onChange={(detailsLabel) => onChange({ ...content, detailsLabel })} /></div>
    </fieldset>
    <div className="space-y-4">
      {content.manualItems.map((item, index) => <article
        key={item.id}
        draggable
        onDragStart={() => setDragIndex(index)}
        onDragOver={(event) => event.preventDefault()}
        onDrop={() => { if (dragIndex !== null) moveItem(dragIndex, index); setDragIndex(null); }}
        onDragEnd={() => setDragIndex(null)}
        className="rounded-lg border border-neutral-200 bg-white p-4"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3">
          <div className="flex items-center gap-2"><GripVertical size={18} className="cursor-grab text-neutral-400" aria-hidden="true" /><strong className="text-sm">{String(index + 1).padStart(2, "0")} · {item.name}</strong></div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={item.enabled} onChange={(event) => updateItem(index, { enabled: event.target.checked })} />前台显示</label>
            <button type="button" aria-label="上移" disabled={index === 0} onClick={() => moveItem(index, index - 1)} className="rounded border p-1.5 disabled:opacity-30"><ArrowUp size={14} /></button>
            <button type="button" aria-label="下移" disabled={index === content.manualItems.length - 1} onClick={() => moveItem(index, index + 1)} className="rounded border p-1.5 disabled:opacity-30"><ArrowDown size={14} /></button>
            <button type="button" aria-label="从模块移除" onClick={() => onChange({ ...content, manualItems: renumber(content.manualItems.filter((_, itemIndex) => itemIndex !== index)) })} className="rounded border border-red-200 p-1.5 text-red-700"><Trash2 size={14} /></button>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField label="产品 ID" value={item.productId} onChange={(productId) => updateItem(index, { productId })} />
          <label className="block text-xs font-semibold">排序<input type="number" min={1} value={item.order} onChange={(event) => updateItem(index, { order: Math.max(1, event.target.valueAsNumber || 1) })} className="mt-1.5 h-10 w-full rounded border px-3 font-normal" /></label>
          <TextField label="产品名称" value={item.name} onChange={(name) => updateItem(index, { name })} />
          <TextField label="副标题" value={item.subtitle} onChange={(subtitle) => updateItem(index, { subtitle })} />
        </div>
        <div className="mt-4"><TextField label="产品说明" value={item.description} multiline onChange={(description) => updateItem(index, { description })} /></div>
        <label className="mt-4 block text-xs font-semibold">三个产品亮点（每行一个）<textarea value={item.highlights.join("\n")} rows={4} onChange={(event) => updateItem(index, { highlights: event.target.value.split("\n").filter(Boolean).slice(0, 8) })} className="mt-1.5 w-full rounded border px-3 py-2 font-normal" /></label>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <TextField label="图片地址" value={item.image} onChange={(image) => updateItem(index, { image })} />
          <div className="self-end"><MediaAssetPicker label="从媒体库选择图片" kind="image" onSelect={(media) => updateItem(index, { image: media.url })} /></div>
          {item.image ? <div className="relative aspect-[4/3] overflow-hidden rounded border bg-neutral-50 md:col-span-2"><Image src={item.image} alt={item.imageAlt || item.name} fill sizes="520px" className="object-contain p-4" /></div> : null}
          <TextField label="图片 ALT" value={item.imageAlt} onChange={(imageAlt) => updateItem(index, { imageAlt })} />
          <TextField label="图片 Title" value={item.imageTitle} onChange={(imageTitle) => updateItem(index, { imageTitle })} />
          <TextField label="详情链接" value={item.href} onChange={(href) => updateItem(index, { href })} />
          <TextField label="询盘按钮文字" value={item.quoteLabel} onChange={(quoteLabel) => updateItem(index, { quoteLabel })} />
          <TextField label="详情按钮文字" value={item.detailsLabel} onChange={(detailsLabel) => updateItem(index, { detailsLabel })} />
          <label className="block text-xs font-semibold text-neutral-600">最后更新<input readOnly value={item.updatedAt || "—"} className="mt-1.5 h-10 w-full rounded border bg-neutral-50 px-3 font-normal" /></label>
        </div>
      </article>)}
      <button type="button" onClick={addItem} className="inline-flex w-full items-center justify-center gap-2 rounded border border-dashed border-neutral-400 px-4 py-3 text-sm font-semibold"><Plus size={16} />添加产品卡片</button>
    </div>
  </div>;
}
