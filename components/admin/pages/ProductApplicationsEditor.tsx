"use client";

import { ArrowDown, ArrowUp, Copy, GripVertical, Plus, RotateCcw, Trash2 } from "lucide-react";
import Image from "next/image";

import { MediaAssetPicker } from "@/components/admin/pages/MediaAssetPicker";
import {
  applicationIconKeys,
  DEFAULT_PRODUCT_APPLICATIONS_CONTENT,
  normalizeProductApplicationsContent,
  type ProductApplicationCard,
  type ProductApplicationsContent,
} from "@/lib/product-applications/config";

type Props = {
  content: ProductApplicationsContent;
  onChange(content: ProductApplicationsContent): void;
};

const fieldClass = "mt-1 h-9 w-full rounded-md border border-neutral-300 bg-white px-2 text-xs outline-none focus:border-[#80C900] focus:ring-2 focus:ring-[#80C900]/15";
const areaClass = "mt-1 w-full rounded-md border border-neutral-300 bg-white px-2 py-2 text-xs outline-none focus:border-[#80C900] focus:ring-2 focus:ring-[#80C900]/15";
const sectionClass = "rounded-lg border border-neutral-200 bg-white p-4";

function cloneDefaults() {
  return structuredClone(DEFAULT_PRODUCT_APPLICATIONS_CONTENT);
}

function uniqueCardId(cards: ProductApplicationCard[], seed: string) {
  const normalized = seed.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "application";
  const base = `application-${normalized}`;
  let candidate = base;
  let suffix = 2;
  while (cards.some((card) => card.id === candidate)) candidate = `${base}-${suffix++}`;
  return candidate;
}

export function ProductApplicationsEditor({ content, onChange }: Props) {
  function update<K extends keyof ProductApplicationsContent>(key: K, value: ProductApplicationsContent[K]) {
    onChange({ ...content, [key]: value });
  }

  function updateAppearance<K extends keyof ProductApplicationsContent["appearance"]>(
    key: K,
    value: ProductApplicationsContent["appearance"][K],
  ) {
    update("appearance", { ...content.appearance, [key]: value });
  }

  function setCards(cards: ProductApplicationCard[]) {
    onChange(normalizeProductApplicationsContent({
      ...content,
      cards: cards.map((card, index) => ({ ...card, order: index })),
    }));
  }

  function updateCard(index: number, changes: Partial<ProductApplicationCard>) {
    setCards(content.cards.map((card, cardIndex) => cardIndex === index ? { ...card, ...changes } : card));
  }

  function moveCard(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= content.cards.length) return;
    const cards = [...content.cards];
    [cards[index], cards[target]] = [cards[target], cards[index]];
    setCards(cards);
  }

  function reorderFromDrag(sourceId: string, targetIndex: number) {
    const sourceIndex = content.cards.findIndex((card) => card.id === sourceId);
    if (sourceIndex < 0 || sourceIndex === targetIndex) return;
    const cards = [...content.cards];
    const [card] = cards.splice(sourceIndex, 1);
    cards.splice(targetIndex, 0, card);
    setCards(cards);
  }

  function addCard() {
    if (content.cards.length >= 12) return;
    const title = "New Application";
    setCards([
      ...content.cards,
      {
        ...structuredClone(DEFAULT_PRODUCT_APPLICATIONS_CONTENT.cards[0]),
        id: uniqueCardId(content.cards, title),
        title,
        description: "Describe the finished product or application.",
        imageAlt: "ZYRON sheet metal application",
        status: "draft",
        order: content.cards.length,
      },
    ]);
  }

  function duplicateCard(index: number) {
    if (content.cards.length >= 12) return;
    const source = content.cards[index];
    const copy = {
      ...structuredClone(source),
      id: uniqueCardId(content.cards, `${source.title}-copy`),
      title: `${source.title} Copy`,
      status: "draft" as const,
    };
    const cards = [...content.cards];
    cards.splice(index + 1, 0, copy);
    setCards(cards);
  }

  function deleteCard(index: number) {
    if (content.cards.length <= 1) return;
    setCards(content.cards.filter((_, cardIndex) => cardIndex !== index));
  }

  const numberFields: Array<[
    keyof ProductApplicationsContent["appearance"], string, number, number, number,
  ]> = [
    ["maxWidth", "Maximum content width", 960, 1920, 1],
    ["paddingY", "Vertical section padding", 48, 180, 1],
    ["cardGap", "Card gap", 12, 48, 1],
    ["desktopColumns", "Desktop columns", 2, 4, 1],
    ["tabletColumns", "Tablet columns", 1, 3, 1],
    ["imageAspectRatio", "Image aspect ratio", 1.2, 2.2, 0.01],
    ["cardRadius", "Card corner radius", 0, 24, 1],
    ["eyebrowSize", "Eyebrow size", 11, 20, 1],
    ["titleSize", "Main title size", 40, 72, 1],
    ["titleWeight", "Main title weight", 400, 800, 50],
    ["subtitleSize", "Description size", 14, 28, 1],
    ["cardTitleSize", "Card title size", 18, 34, 1],
    ["cardDescriptionSize", "Card description size", 12, 20, 1],
    ["hoverScale", "Image hover scale", 1, 1.08, 0.01],
    ["animationDuration", "Animation duration", 0, 1000, 10],
  ];
  const colorFields: Array<[keyof ProductApplicationsContent["appearance"], string]> = [
    ["backgroundColor", "Section background"],
    ["surfaceColor", "Image surface"],
    ["cardOverlayColor", "Card information rail"],
    ["textColor", "Primary text"],
    ["mutedTextColor", "Secondary text"],
    ["borderColor", "Card border"],
    ["accentColor", "Brand accent"],
  ];

  return (
    <div className="space-y-5" data-product-applications-editor>
      <section className={sectionClass}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-neutral-900">Applications module</h4>
            <p className="mt-1 text-[11px] text-neutral-500">Public-facing content is English only. Save a draft, preview it, then publish.</p>
          </div>
          <button type="button" aria-label="Restore Applications defaults" onClick={() => onChange(cloneDefaults())} className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 px-3 py-2 text-xs font-semibold">
            <RotateCcw size={14} />Restore defaults
          </button>
        </div>
        <div className="mt-4 space-y-3">
          <label className="flex items-center gap-2 text-xs font-medium"><input type="checkbox" aria-label="Enable Applications module" checked={content.enabled} onChange={(event) => update("enabled", event.target.checked)} />Enable Applications module</label>
          {([
            ["eyebrow", "Eyebrow"],
            ["title", "Module title"],
            ["countLabel", "Application count label"],
            ["footerEyebrow", "CTA eyebrow"],
            ["footerTitle", "CTA title"],
            ["footerLinkLabel", "CTA link label"],
            ["footerLinkHref", "CTA link"],
          ] as Array<[keyof ProductApplicationsContent, string]>).map(([key, label]) => (
            <label key={key} className="block text-xs font-medium text-neutral-600">{label}
              <input aria-label={label} value={String(content[key])} onChange={(event) => update(key, event.target.value as never)} className={fieldClass} />
            </label>
          ))}
          <label className="block text-xs font-medium text-neutral-600">Module description
            <textarea aria-label="Module description" rows={3} value={content.description} onChange={(event) => update("description", event.target.value)} className={areaClass} />
          </label>
          <label className="block text-xs font-medium text-neutral-600">Background image
            <input aria-label="Background image" value={content.backgroundImage} onChange={(event) => update("backgroundImage", event.target.value)} className={fieldClass} />
          </label>
          <MediaAssetPicker label="Choose background from media library" kind="image" onSelect={(media) => onChange({ ...content, backgroundImage: media.url, backgroundImageAlt: media.altText || content.backgroundImageAlt })} />
          <div className="flex flex-wrap gap-5">
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={content.animationEnabled} onChange={(event) => update("animationEnabled", event.target.checked)} />Enable animations</label>
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={content.footerEnabled} onChange={(event) => update("footerEnabled", event.target.checked)} />Show footer CTA</label>
          </div>
        </div>
      </section>

      <section className={sectionClass}>
        <h4 className="text-sm font-bold text-neutral-900">Appearance and typography</h4>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {numberFields.map(([key, label, min, max, step]) => (
            <label key={key} className="text-xs font-medium text-neutral-600">{label}
              <input type="number" aria-label={label} min={min} max={max} step={step} value={Number(content.appearance[key])} onChange={(event) => updateAppearance(key, Number(event.target.value) as never)} className={fieldClass} />
            </label>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {colorFields.map(([key, label]) => (
            <label key={key} className="grid grid-cols-[40px_1fr] items-end gap-2 text-xs font-medium text-neutral-600">
              <input type="color" aria-label={`${label} picker`} value={String(content.appearance[key])} onChange={(event) => updateAppearance(key, event.target.value as never)} className="h-9 w-10 rounded border" />
              <span>{label}<input aria-label={label} value={String(content.appearance[key])} onChange={(event) => updateAppearance(key, event.target.value as never)} className={fieldClass} /></span>
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-neutral-900">Application cards</h4>
            <p className="mt-1 text-[11px] text-neutral-500">Drag or use arrows to reorder. Only enabled, published cards appear publicly.</p>
          </div>
          <button type="button" aria-label="Add application card" disabled={content.cards.length >= 12} onClick={addCard} className="inline-flex items-center gap-1.5 rounded-md bg-[#80C900] px-3 py-2 text-xs font-bold text-[#11150D] disabled:opacity-40"><Plus size={14} />Add card</button>
        </div>

        {content.cards.map((card, index) => (
          <article
            key={card.id}
            draggable
            data-testid="application-editor-card"
            data-card-id={card.id}
            onDragStart={(event) => event.dataTransfer.setData("text/application-card-id", card.id)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => { event.preventDefault(); reorderFromDrag(event.dataTransfer.getData("text/application-card-id"), index); }}
            className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2"><GripVertical size={17} className="text-neutral-400" /><strong className="text-xs">Card {index + 1} · {card.title}</strong><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${card.status === "published" ? "bg-lime-100 text-lime-800" : "bg-amber-100 text-amber-800"}`}>{card.status}</span></div>
              <div className="flex gap-1.5">
                <button type="button" aria-label={`Duplicate application card ${index + 1}`} onClick={() => duplicateCard(index)} className="rounded border p-1.5"><Copy size={14} /></button>
                <button type="button" aria-label={`Move application card up ${index + 1}`} disabled={index === 0} onClick={() => moveCard(index, -1)} className="rounded border p-1.5 disabled:opacity-30"><ArrowUp size={14} /></button>
                <button type="button" aria-label={`Move application card down ${index + 1}`} disabled={index === content.cards.length - 1} onClick={() => moveCard(index, 1)} className="rounded border p-1.5 disabled:opacity-30"><ArrowDown size={14} /></button>
                <button type="button" aria-label={`Delete application card ${index + 1}`} disabled={content.cards.length <= 1} onClick={() => deleteCard(index)} className="rounded border border-red-200 p-1.5 text-red-600 disabled:opacity-30"><Trash2 size={14} /></button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-[180px_1fr]">
              <div className="relative aspect-video overflow-hidden rounded-md border bg-neutral-100">
                <Image src={card.image} alt={card.imageAlt} fill sizes="180px" className="object-cover" unoptimized />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center gap-2 text-xs"><input type="checkbox" aria-label={`Card ${index + 1} enabled`} checked={card.enabled} onChange={(event) => updateCard(index, { enabled: event.target.checked })} />Enabled</label>
                <label className="text-xs font-medium text-neutral-600">Status
                  <select aria-label={`Card ${index + 1} status`} value={card.status} onChange={(event) => updateCard(index, { status: event.target.value as ProductApplicationCard["status"] })} className={fieldClass}><option value="published">Published</option><option value="draft">Draft</option></select>
                </label>
                <label className="col-span-2 text-xs font-medium text-neutral-600">Title<input aria-label={`Card ${index + 1} title`} value={card.title} onChange={(event) => updateCard(index, { title: event.target.value })} className={fieldClass} /></label>
                <label className="col-span-2 text-xs font-medium text-neutral-600">Description<textarea aria-label={`Card ${index + 1} description`} rows={2} value={card.description} onChange={(event) => updateCard(index, { description: event.target.value })} className={areaClass} /></label>
                <label className="col-span-2 text-xs font-medium text-neutral-600">Image<input aria-label={`Card ${index + 1} image`} value={card.image} onChange={(event) => updateCard(index, { image: event.target.value })} className={fieldClass} /></label>
                <label className="col-span-2 text-xs font-medium text-neutral-600">Image ALT<input aria-label={`Card ${index + 1} image ALT`} value={card.imageAlt} onChange={(event) => updateCard(index, { imageAlt: event.target.value })} className={fieldClass} /></label>
                <div className="col-span-2"><MediaAssetPicker label={`Card ${index + 1} choose image from media library`} kind="image" onSelect={(media) => updateCard(index, { image: media.url, imageAlt: media.altText || card.imageAlt })} /></div>
                <label className="text-xs font-medium text-neutral-600">Icon<select aria-label={`Card ${index + 1} icon`} value={card.icon} onChange={(event) => updateCard(index, { icon: event.target.value as ProductApplicationCard["icon"] })} className={fieldClass}>{applicationIconKeys.map((icon) => <option key={icon} value={icon}>{icon}</option>)}</select></label>
                <label className="text-xs font-medium text-neutral-600">Destination type<select aria-label={`Card ${index + 1} destination type`} value={card.destinationType} onChange={(event) => updateCard(index, { destinationType: event.target.value as ProductApplicationCard["destinationType"] })} className={fieldClass}><option value="application">Application page</option><option value="category">Product category</option><option value="custom">Custom link</option></select></label>
                <label className="col-span-2 text-xs font-medium text-neutral-600">Destination URL<input aria-label={`Card ${index + 1} destination URL`} value={card.href} onChange={(event) => updateCard(index, { href: event.target.value })} className={fieldClass} /></label>
                <label className="col-span-2 text-xs font-medium text-neutral-600">Related category slugs<input aria-label={`Card ${index + 1} related categories`} value={card.relatedCategorySlugs.join(", ")} onChange={(event) => updateCard(index, { relatedCategorySlugs: event.target.value.split(",").map((value) => value.trim()).filter(Boolean) })} className={fieldClass} /></label>
                <label className="text-xs font-medium text-neutral-600">Horizontal focal point<input type="number" min={0} max={100} aria-label={`Card ${index + 1} horizontal focal point`} value={card.focalX} onChange={(event) => updateCard(index, { focalX: Number(event.target.value) })} className={fieldClass} /></label>
                <label className="text-xs font-medium text-neutral-600">Vertical focal point<input type="number" min={0} max={100} aria-label={`Card ${index + 1} vertical focal point`} value={card.focalY} onChange={(event) => updateCard(index, { focalY: Number(event.target.value) })} className={fieldClass} /></label>
                <label className="col-span-2 text-xs font-medium text-neutral-600">Image scale<input type="number" min={0.8} max={1.3} step={0.01} aria-label={`Card ${index + 1} image scale`} value={card.imageScale} onChange={(event) => updateCard(index, { imageScale: Number(event.target.value) })} className={fieldClass} /></label>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
