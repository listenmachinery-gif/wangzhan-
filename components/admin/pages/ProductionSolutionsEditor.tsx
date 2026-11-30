"use client";

import { ArrowDown, ArrowUp, Copy, Move, Plus, RotateCcw, Trash2 } from "lucide-react";
import Image from "next/image";
import { type PointerEvent, useEffect, useMemo, useState } from "react";

import { MediaAssetPicker } from "@/components/admin/pages/MediaAssetPicker";
import {
  DEFAULT_PRODUCTION_SOLUTIONS_CONTENT,
  normalizeProductionSolutionsContent,
  type ProductionSolutionAnnotation,
  type ProductionSolutionItem,
  type ProductionSolutionsContent,
} from "@/lib/production-solutions/config";

type Props = {
  content: ProductionSolutionsContent;
  onChange(content: ProductionSolutionsContent): void;
};

type DragTarget = { annotationId: string; kind: "label" | "target" } | null;

const fieldClass = "mt-1 h-9 w-full rounded-md border border-neutral-300 bg-white px-2 text-xs outline-none focus:border-[#80C900] focus:ring-2 focus:ring-[#80C900]/15";
const areaClass = "mt-1 w-full rounded-md border border-neutral-300 bg-white px-2 py-2 text-xs outline-none focus:border-[#80C900] focus:ring-2 focus:ring-[#80C900]/15";
const sectionClass = "rounded-lg border border-neutral-200 bg-white p-4";
const buttonClass = "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 text-xs font-semibold text-neutral-700 outline-none hover:border-[#80C900] focus-visible:ring-2 focus-visible:ring-[#80C900]";

function cloneDefaults() {
  return structuredClone(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT);
}

function slugify(value: string, fallback: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || fallback;
}

function uniqueId(existing: string[], seed: string, fallback: string) {
  const base = slugify(seed, fallback);
  let candidate = base;
  let suffix = 2;
  while (existing.includes(candidate)) candidate = `${base}-${suffix++}`;
  return candidate;
}

function clampPercentage(value: number) {
  return Math.round(Math.min(100, Math.max(0, value)) * 10) / 10;
}

function AnnotationCanvas({
  solution,
  onUpdate,
}: {
  solution: ProductionSolutionItem;
  onUpdate(annotationId: string, changes: Partial<ProductionSolutionAnnotation>): void;
}) {
  const [dragTarget, setDragTarget] = useState<DragTarget>(null);
  const visible = solution.annotations.filter((annotation) => annotation.enabled);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = clampPercentage(((event.clientX - rect.left) / rect.width) * 100);
    const y = clampPercentage(((event.clientY - rect.top) / rect.height) * 100);
    if (dragTarget.kind === "label") {
      onUpdate(dragTarget.annotationId, {
        labelX: x,
        labelY: y,
        lineStartX: x,
        lineStartY: clampPercentage(y + 7),
      });
    } else {
      onUpdate(dragTarget.annotationId, { anchorX: x, anchorY: y });
    }
  }

  return (
    <div
      data-testid="annotation-editor-canvas"
      className="relative aspect-[1920/682] touch-none overflow-hidden rounded-md border border-neutral-300 bg-neutral-50"
      onPointerMove={handlePointerMove}
      onPointerUp={() => setDragTarget(null)}
      onPointerCancel={() => setDragTarget(null)}
      onPointerLeave={(event) => {
        if (event.buttons === 0) setDragTarget(null);
      }}
    >
      <Image src={solution.image} alt="" fill sizes="920px" className="pointer-events-none object-contain" />
      <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {visible.map((annotation) => (
          <line key={annotation.id} x1={annotation.lineStartX} y1={annotation.lineStartY} x2={annotation.anchorX} y2={annotation.anchorY} stroke="#80C900" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      {visible.map((annotation, index) => (
        <div key={annotation.id}>
          <button
            type="button"
            aria-label={`Drag annotation ${index + 1} label`}
            className="absolute z-10 max-w-[150px] -translate-x-1/2 -translate-y-1/2 cursor-move rounded-sm border border-white/20 bg-[#595E66] px-2 py-1 text-left text-[9px] font-semibold leading-tight text-white shadow"
            style={{ left: `${annotation.labelX}%`, top: `${annotation.labelY}%` }}
            onPointerDown={(event) => {
              event.preventDefault();
              setDragTarget({ annotationId: annotation.id, kind: "label" });
            }}
          >
            <span className="mr-1 text-[#80C900]">{String(index + 1).padStart(2, "0")}</span>{annotation.label}
          </button>
          <button
            type="button"
            aria-label={`Drag annotation ${index + 1} target`}
            className="absolute z-10 size-3 -translate-x-1/2 -translate-y-1/2 cursor-crosshair rounded-full border-2 border-[#80C900] bg-white shadow"
            style={{ left: `${annotation.anchorX}%`, top: `${annotation.anchorY}%` }}
            onPointerDown={(event) => {
              event.preventDefault();
              setDragTarget({ annotationId: annotation.id, kind: "target" });
            }}
          />
        </div>
      ))}
      <div className="pointer-events-none absolute bottom-2 left-2 rounded bg-black/70 px-2 py-1 text-[10px] text-white">
        Drag a label or green target point; coordinates remain percentage-based.
      </div>
    </div>
  );
}

export function ProductionSolutionsEditor({ content, onChange }: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedSolution = content.solutions[selectedIndex] ?? content.solutions[0];

  useEffect(() => {
    if (selectedIndex >= content.solutions.length) setSelectedIndex(Math.max(0, content.solutions.length - 1));
  }, [content.solutions.length, selectedIndex]);

  function update<K extends keyof ProductionSolutionsContent>(key: K, value: ProductionSolutionsContent[K]) {
    onChange({ ...content, [key]: value });
  }

  function updateAppearance<K extends keyof ProductionSolutionsContent["appearance"]>(
    key: K,
    value: ProductionSolutionsContent["appearance"][K],
  ) {
    update("appearance", { ...content.appearance, [key]: value });
  }

  function setSolutions(solutions: ProductionSolutionItem[]) {
    onChange(normalizeProductionSolutionsContent({
      ...content,
      solutions: solutions.map((solution, index) => ({ ...solution, order: index })),
    }));
  }

  function updateSolution(index: number, changes: Partial<ProductionSolutionItem>) {
    setSolutions(content.solutions.map((solution, solutionIndex) => solutionIndex === index ? { ...solution, ...changes } : solution));
  }

  function moveSolution(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= content.solutions.length) return;
    const solutions = [...content.solutions];
    [solutions[index], solutions[target]] = [solutions[target], solutions[index]];
    setSolutions(solutions);
    if (selectedIndex === index) setSelectedIndex(target);
    else if (selectedIndex === target) setSelectedIndex(index);
  }

  function addSolution() {
    if (content.solutions.length >= 10) return;
    const ids = content.solutions.map((solution) => solution.id);
    const solution: ProductionSolutionItem = {
      ...structuredClone(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT.solutions[0]),
      id: uniqueId(ids, "new-production-solution", "production-solution"),
      status: "draft",
      order: content.solutions.length,
      number: String(content.solutions.length + 1).padStart(2, "0"),
      title: "New Production Solution",
      titleZh: "新生产解决方案",
      navLabel: "New Solution",
      description: "Describe the integrated production line and its manufacturing outcome.",
      descriptionZh: "描述整套生产线及其制造成果。",
      imageAlt: "ZYRON integrated automated production line",
      annotations: [
        {
          ...structuredClone(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT.solutions[0].annotations[0]),
          id: "new-process",
          order: 0,
          label: "New Process",
          labelZh: "新工艺",
          labelX: 50,
          labelY: 20,
          lineStartX: 50,
          lineStartY: 27,
          anchorX: 50,
          anchorY: 52,
        },
      ],
    };
    setSolutions([...content.solutions, solution]);
    setSelectedIndex(content.solutions.length);
  }

  function duplicateSolution(index: number) {
    if (content.solutions.length >= 10) return;
    const source = content.solutions[index];
    const copy: ProductionSolutionItem = {
      ...structuredClone(source),
      id: uniqueId(content.solutions.map((solution) => solution.id), `${source.id}-copy`, "production-solution-copy"),
      title: `${source.title} Copy`,
      titleZh: `${source.titleZh}副本`,
      status: "draft",
    };
    const solutions = [...content.solutions];
    solutions.splice(index + 1, 0, copy);
    setSolutions(solutions);
    setSelectedIndex(index + 1);
  }

  function deleteSolution(index: number) {
    if (content.solutions.length <= 1) return;
    setSolutions(content.solutions.filter((_, solutionIndex) => solutionIndex !== index));
    setSelectedIndex((current) => Math.min(current, content.solutions.length - 2));
  }

  function setAnnotations(annotations: ProductionSolutionAnnotation[]) {
    if (!selectedSolution) return;
    updateSolution(selectedIndex, {
      annotations: annotations.map((annotation, index) => ({ ...annotation, order: index })),
    });
  }

  function updateAnnotation(annotationId: string, changes: Partial<ProductionSolutionAnnotation>) {
    if (!selectedSolution) return;
    setAnnotations(selectedSolution.annotations.map((annotation) => annotation.id === annotationId ? { ...annotation, ...changes } : annotation));
  }

  function moveAnnotation(index: number, direction: -1 | 1) {
    if (!selectedSolution) return;
    const target = index + direction;
    if (target < 0 || target >= selectedSolution.annotations.length) return;
    const annotations = [...selectedSolution.annotations];
    [annotations[index], annotations[target]] = [annotations[target], annotations[index]];
    setAnnotations(annotations);
  }

  function addAnnotation() {
    if (!selectedSolution || selectedSolution.annotations.length >= 16) return;
    const annotation: ProductionSolutionAnnotation = {
      id: uniqueId(selectedSolution.annotations.map((item) => item.id), "new-process", "process"),
      enabled: true,
      order: selectedSolution.annotations.length,
      label: "New Process",
      labelZh: "新工艺",
      labelX: 50,
      labelY: 20,
      lineStartX: 50,
      lineStartY: 27,
      anchorX: 50,
      anchorY: 52,
    };
    setAnnotations([...selectedSolution.annotations, annotation]);
  }

  function deleteAnnotation(index: number) {
    if (!selectedSolution || selectedSolution.annotations.length <= 1) return;
    setAnnotations(selectedSolution.annotations.filter((_, annotationIndex) => annotationIndex !== index));
  }

  const numberFields = useMemo(() => ([
    ["maxWidth", "Maximum content width", 960, 1920, 1],
    ["paddingY", "Vertical section padding", 48, 180, 1],
    ["stageRadius", "Stage corner radius", 0, 24, 1],
    ["eyebrowSize", "Eyebrow size", 11, 20, 1],
    ["titleSize", "Main title size", 40, 72, 1],
    ["titleWeight", "Main title weight", 400, 800, 50],
    ["subtitleSize", "Subtitle size", 16, 32, 1],
    ["descriptionSize", "Description size", 14, 28, 1],
    ["annotationSize", "Annotation size", 9, 18, 1],
    ["navigationSize", "Navigation size", 11, 20, 1],
    ["animationDuration", "Animation duration", 0, 1000, 10],
  ] as const), []);
  const colorFields = useMemo(() => ([
    ["backgroundColor", "Section background"],
    ["surfaceColor", "Stage surface"],
    ["textColor", "Primary text"],
    ["mutedTextColor", "Secondary text"],
    ["accentColor", "Brand accent"],
    ["annotationBackgroundColor", "Annotation background"],
    ["annotationTextColor", "Annotation text"],
    ["borderColor", "Border color"],
  ] as const), []);

  return (
    <div className="space-y-5" data-production-solutions-editor>
      <section className={sectionClass}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-neutral-900">Complete Production Solutions</h4>
            <p className="mt-1 text-[11px] text-neutral-500">Public output uses English only. Chinese fields remain available for internal content operations.</p>
          </div>
          <button type="button" aria-label="Restore Production Solutions defaults" onClick={() => { onChange(cloneDefaults()); setSelectedIndex(0); }} className={buttonClass}>
            <RotateCcw size={14} />Restore defaults
          </button>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="col-span-full flex items-center gap-2 text-xs font-medium"><input type="checkbox" aria-label="Enable Production Solutions module" checked={content.enabled} onChange={(event) => update("enabled", event.target.checked)} />Enable Production Solutions module</label>
          <label className="text-xs font-medium text-neutral-600">Eyebrow<input aria-label="Module eyebrow" value={content.eyebrow} onChange={(event) => update("eyebrow", event.target.value)} className={fieldClass} /></label>
          <label className="text-xs font-medium text-neutral-600">Module title<input aria-label="Module title" value={content.title} onChange={(event) => update("title", event.target.value)} className={fieldClass} /></label>
          <label className="col-span-full text-xs font-medium text-neutral-600">Subtitle<input aria-label="Module subtitle" value={content.subtitle} onChange={(event) => update("subtitle", event.target.value)} className={fieldClass} /></label>
          <label className="col-span-full text-xs font-medium text-neutral-600">Supporting description<textarea aria-label="Module description" value={content.description} onChange={(event) => update("description", event.target.value)} rows={3} className={areaClass} /></label>
          <label className="text-xs font-medium text-neutral-600">CTA label<input aria-label="CTA label" value={content.ctaLabel} onChange={(event) => update("ctaLabel", event.target.value)} className={fieldClass} /></label>
          <label className="text-xs font-medium text-neutral-600">CTA URL<input aria-label="CTA URL" value={content.ctaHref} onChange={(event) => update("ctaHref", event.target.value)} className={fieldClass} /></label>
          <label className="flex items-center gap-2 text-xs font-medium"><input type="checkbox" aria-label="Enable autoplay" checked={content.autoplayEnabled} onChange={(event) => update("autoplayEnabled", event.target.checked)} />Enable autoplay</label>
          <label className="text-xs font-medium text-neutral-600">Autoplay interval<input type="number" min={3000} max={30000} step={500} aria-label="Autoplay interval" value={content.autoplayInterval} onChange={(event) => update("autoplayInterval", Number(event.target.value))} className={fieldClass} /></label>
          <label className="col-span-full flex items-center gap-2 text-xs font-medium"><input type="checkbox" aria-label="Enable transition animation" checked={content.animationEnabled} onChange={(event) => update("animationEnabled", event.target.checked)} />Enable transition animation</label>
        </div>
      </section>

      <section className={sectionClass}>
        <h4 className="text-sm font-bold text-neutral-900">Appearance</h4>
        <p className="mt-1 text-[11px] text-neutral-500">Typography defaults mirror the preceding Applications module.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {numberFields.map(([key, label, min, max, step]) => (
            <label key={key} className="text-xs font-medium text-neutral-600">{label}<input type="number" min={min} max={max} step={step} aria-label={label} value={content.appearance[key]} onChange={(event) => updateAppearance(key, Number(event.target.value))} className={fieldClass} /></label>
          ))}
          {colorFields.map(([key, label]) => (
            <label key={key} className="text-xs font-medium text-neutral-600">{label}<div className="mt-1 flex gap-2"><input type="color" aria-label={`${label} color picker`} value={content.appearance[key]} onChange={(event) => updateAppearance(key, event.target.value)} className="h-9 w-11 rounded border border-neutral-300 bg-white" /><input aria-label={label} value={content.appearance[key]} onChange={(event) => updateAppearance(key, event.target.value)} className={fieldClass.replace("mt-1 ", "")} /></div></label>
          ))}
        </div>
      </section>

      <section className={sectionClass}>
        <div className="flex items-center justify-between gap-3">
          <div><h4 className="text-sm font-bold text-neutral-900">Production solutions</h4><p className="mt-1 text-[11px] text-neutral-500">Reorder, publish and select a line to edit its process callouts below.</p></div>
          <button type="button" aria-label="Add production solution" onClick={addSolution} className={buttonClass}><Plus size={14} />Add solution</button>
        </div>
        <div className="mt-4 space-y-4">
          {content.solutions.map((solution, index) => (
            <article key={solution.id} data-testid="production-solution-editor-card" data-solution-id={solution.id} className={`rounded-md border p-4 ${selectedIndex === index ? "border-[#80C900] bg-[#80C900]/[0.03]" : "border-neutral-200"}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button type="button" onClick={() => setSelectedIndex(index)} className="text-left outline-none focus-visible:ring-2 focus-visible:ring-[#80C900]">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5F9500]">Solution {String(index + 1).padStart(2, "0")}</span>
                  <h5 className="mt-1 text-sm font-bold text-neutral-900">{solution.title}</h5>
                </button>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" aria-label={`Move production solution up ${index + 1}`} onClick={() => moveSolution(index, -1)} className={buttonClass}><ArrowUp size={13} /></button>
                  <button type="button" aria-label={`Move production solution down ${index + 1}`} onClick={() => moveSolution(index, 1)} className={buttonClass}><ArrowDown size={13} /></button>
                  <button type="button" aria-label={`Duplicate production solution ${index + 1}`} onClick={() => duplicateSolution(index)} className={buttonClass}><Copy size={13} /></button>
                  <button type="button" aria-label={`Delete production solution ${index + 1}`} onClick={() => deleteSolution(index)} className={buttonClass}><Trash2 size={13} /></button>
                </div>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="flex items-center gap-2 text-xs font-medium"><input type="checkbox" aria-label={`Solution ${index + 1} enabled`} checked={solution.enabled} onChange={(event) => updateSolution(index, { enabled: event.target.checked })} />Visible</label>
                <label className="text-xs font-medium text-neutral-600">Status<select aria-label={`Solution ${index + 1} status`} value={solution.status} onChange={(event) => updateSolution(index, { status: event.target.value as ProductionSolutionItem["status"] })} className={fieldClass}><option value="draft">Draft</option><option value="published">Published</option></select></label>
                <label className="text-xs font-medium text-neutral-600">Display number<input aria-label={`Solution ${index + 1} number`} value={solution.number} onChange={(event) => updateSolution(index, { number: event.target.value })} className={fieldClass} /></label>
                <label className="text-xs font-medium text-neutral-600">Navigation label<input aria-label={`Solution ${index + 1} navigation label`} value={solution.navLabel} onChange={(event) => updateSolution(index, { navLabel: event.target.value })} className={fieldClass} /></label>
                <label className="text-xs font-medium text-neutral-600">English title<input aria-label={`Solution ${index + 1} English title`} value={solution.title} onChange={(event) => updateSolution(index, { title: event.target.value })} className={fieldClass} /></label>
                <label className="text-xs font-medium text-neutral-600">Chinese title<input aria-label={`Solution ${index + 1} Chinese title`} value={solution.titleZh} onChange={(event) => updateSolution(index, { titleZh: event.target.value })} className={fieldClass} /></label>
                <label className="text-xs font-medium text-neutral-600">English description<textarea aria-label={`Solution ${index + 1} English description`} value={solution.description} onChange={(event) => updateSolution(index, { description: event.target.value })} rows={3} className={areaClass} /></label>
                <label className="text-xs font-medium text-neutral-600">Chinese description<textarea aria-label={`Solution ${index + 1} Chinese description`} value={solution.descriptionZh} onChange={(event) => updateSolution(index, { descriptionZh: event.target.value })} rows={3} className={areaClass} /></label>
                <label className="col-span-full text-xs font-medium text-neutral-600">Image<input aria-label={`Solution ${index + 1} image`} value={solution.image} onChange={(event) => updateSolution(index, { image: event.target.value })} className={fieldClass} /></label>
                <label className="col-span-full text-xs font-medium text-neutral-600">Image ALT<input aria-label={`Solution ${index + 1} image ALT`} value={solution.imageAlt} onChange={(event) => updateSolution(index, { imageAlt: event.target.value })} className={fieldClass} /></label>
                <div className="col-span-full"><MediaAssetPicker label={`Solution ${index + 1} choose image from media library`} kind="image" onSelect={(media) => updateSolution(index, { image: media.url, imageAlt: media.altText || solution.imageAlt })} /></div>
                <button type="button" onClick={() => setSelectedIndex(index)} className={`${buttonClass} col-span-full`}><Move size={14} />Edit annotations for solution {index + 1}</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {selectedSolution ? (
        <section className={sectionClass}>
          <div className="flex items-center justify-between gap-3">
            <div><h4 className="text-sm font-bold text-neutral-900">Process annotations · {selectedSolution.title}</h4><p className="mt-1 text-[11px] text-neutral-500">Drag labels and targets on the image, then fine-tune every coordinate below.</p></div>
            <button type="button" aria-label="Add process annotation" onClick={addAnnotation} className={buttonClass}><Plus size={14} />Add annotation</button>
          </div>
          <div className="mt-4"><AnnotationCanvas solution={selectedSolution} onUpdate={updateAnnotation} /></div>
          <div className="mt-4 space-y-3">
            {selectedSolution.annotations.map((annotation, index) => (
              <article key={annotation.id} data-testid="production-solution-annotation-editor" data-annotation-id={annotation.id} className="rounded-md border border-neutral-200 p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2"><span className="grid size-7 place-items-center rounded bg-[#80C900]/15 text-[10px] font-bold text-[#5F9500]">{String(index + 1).padStart(2, "0")}</span><strong className="text-xs text-neutral-900">{annotation.label}</strong></div>
                  <div className="flex gap-1.5">
                    <button type="button" aria-label={`Move annotation up ${index + 1}`} onClick={() => moveAnnotation(index, -1)} className={buttonClass}><ArrowUp size={13} /></button>
                    <button type="button" aria-label={`Move annotation down ${index + 1}`} onClick={() => moveAnnotation(index, 1)} className={buttonClass}><ArrowDown size={13} /></button>
                    <button type="button" aria-label={`Delete annotation ${index + 1}`} onClick={() => deleteAnnotation(index)} className={buttonClass}><Trash2 size={13} /></button>
                  </div>
                </div>
                <div className="mt-3 grid gap-3 md:grid-cols-4">
                  <label className="col-span-full flex items-center gap-2 text-xs font-medium"><input type="checkbox" aria-label={`Annotation ${index + 1} enabled`} checked={annotation.enabled} onChange={(event) => updateAnnotation(annotation.id, { enabled: event.target.checked })} />Visible</label>
                  <label className="md:col-span-2 text-xs font-medium text-neutral-600">English label<input aria-label={`Annotation ${index + 1} English label`} value={annotation.label} onChange={(event) => updateAnnotation(annotation.id, { label: event.target.value })} className={fieldClass} /></label>
                  <label className="md:col-span-2 text-xs font-medium text-neutral-600">Chinese label<input aria-label={`Annotation ${index + 1} Chinese label`} value={annotation.labelZh} onChange={(event) => updateAnnotation(annotation.id, { labelZh: event.target.value })} className={fieldClass} /></label>
                  {([
                    ["labelX", "label X"], ["labelY", "label Y"],
                    ["lineStartX", "line start X"], ["lineStartY", "line start Y"],
                    ["anchorX", "target X"], ["anchorY", "target Y"],
                  ] as Array<[keyof Pick<ProductionSolutionAnnotation, "labelX" | "labelY" | "lineStartX" | "lineStartY" | "anchorX" | "anchorY">, string]>).map(([key, label]) => (
                    <label key={key} className="text-xs font-medium text-neutral-600">{label}<input type="number" min={0} max={100} step={0.1} aria-label={`Annotation ${index + 1} ${label}`} value={annotation[key]} onChange={(event) => updateAnnotation(annotation.id, { [key]: Number(event.target.value) })} className={fieldClass} /></label>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
