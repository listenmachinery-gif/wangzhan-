"use client";

import { materializeLaserDocument } from "@/lib/product-detail/zys-content";
import { materializePremiumShearDocument } from "@/lib/product-detail/premium-shear-content";

import {
  draggable,
  dropTargetForElements,
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  Copy,
  History,
  Laptop,
  Monitor,
  Plus,
  Redo2,
  Save,
  Smartphone,
  Trash2,
  Undo2,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { MediaAssetPicker, type LibraryMediaKind } from "@/components/admin/pages/MediaAssetPicker";
import {
  ProductExplorerEditor,
  type ProductExplorerCategoryOption,
  type ProductExplorerProductOption,
} from "@/components/admin/pages/ProductExplorerEditor";
import { ProductSearchEditor } from "@/components/admin/pages/ProductSearchEditor";
import { ProductSelectionEditor } from "@/components/admin/pages/ProductSelectionEditor";
import { FeaturedMachinesEditor } from "@/components/admin/pages/FeaturedMachinesEditor";
import { ProductApplicationsEditor } from "@/components/admin/pages/ProductApplicationsEditor";
import { ProductionSolutionsEditor } from "@/components/admin/pages/ProductionSolutionsEditor";
import { EngineeringSupportEditor } from "@/components/admin/pages/EngineeringSupportEditor";
import { ProductInquiryEditor } from "@/components/admin/pages/ProductInquiryEditor";
import { ProductDetailPageEditor } from "@/components/admin/product-detail/ProductDetailPageEditor";
import { CategoryModuleEditor } from "@/components/admin/category-pages/CategoryModuleEditor";
import { CategoryPageTemplate } from "@/components/category-page/CategoryPageTemplate";
import { PageRenderer } from "@/components/page-builder/PageRenderer";
import { ensureSixAboutDeliveryProcesses } from "@/lib/page-builder/about-delivery-processes";
import { INDUSTRIAL_PAGE_TEMPLATES } from "@/lib/page-builder/industrial-templates";
import { HARSLE_LAYOUT_TEMPLATES } from "@/lib/page-builder/harsle-layout-templates";
import { formatAdminEnum } from "@/lib/admin/localization";
import {
  componentRegistry,
  getComponentDefinition,
  type ComponentDefinition,
} from "@/lib/page-builder/registry";
import {
  pageDocumentSchema,
  type PageDocument,
  type PageNode,
  type PageNodePlacement,
  type PageStyle,
  type PageTextStyle,
} from "@/lib/page-builder/schema";
import { productExplorerContentSchema } from "@/lib/product-explorer/config";
import { productSearchContentSchema } from "@/lib/product-search/config";
import { productSelectionContentSchema } from "@/lib/product-selection/config";
import { featuredMachinesContentSchema } from "@/lib/featured-machines/config";
import { productApplicationsContentSchema } from "@/lib/product-applications/config";
import { productionSolutionsContentSchema } from "@/lib/production-solutions/config";
import { engineeringSupportContentSchema } from "@/lib/engineering-support/config";
import { productInquiryContentSchema } from "@/lib/product-inquiry/config";
import { QC11K_SLUG } from "@/lib/product-detail/qc11k";
import { productDetailPageContentSchema, type ProductDetailPageContent } from "@/lib/product-detail/schema";
import { createCategoryBuilderNode, getCategoryModuleDefinitions } from "@/lib/category-page/admin";
import type { CategoryPageRenderContext } from "@/lib/category-page/context";

type Device = "desktop" | "tablet" | "mobile";
// Only objects created by the typed QC11K editor can contain transient input
// (a cleared required field or a trailing space). Validate stored data normally.
const qc11kInputs = new WeakMap<PageNode, ProductDetailPageContent>();

type BuilderPage = {
  id: string;
  name: string;
  slug: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  version: number;
  document: PageDocument;
};
type Persist = (input: {
  document: PageDocument;
  version: number;
  mode: "manual" | "auto";
}) => Promise<{ version: number } | void> | { version: number } | void;

const previewSimulationCss = `
  [data-device="mobile"] [data-page-component] { overflow-wrap: anywhere; }
  [data-device="mobile"] [data-page-component] .grid { grid-template-columns: minmax(0, 1fr) !important; }
  [data-device="mobile"] [data-page-component] h1 { font-size: 2.5rem !important; line-height: 1.05 !important; }
  [data-device="mobile"] [data-page-component] h2 { font-size: 2.25rem !important; line-height: 1.08 !important; }
  [data-device="mobile"] [data-page-component] h3 { font-size: 1.5rem !important; line-height: 1.15 !important; }
  [data-device="tablet"] [data-page-component] h1,
  [data-device="tablet"] [data-page-component] h2 { font-size: 3rem !important; line-height: 1.08 !important; }
`;

function clone<T>(value: T): T {
  return structuredClone(value);
}
function createId(type: string) {
  return `${type.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const repeaterFieldLabels: Record<string, string> = {
  id: "内部标识",
  name: "导航名称",
  eyebrow: "英文小标题",
  headline: "英文主标题",
  excerpt: "文章摘要",
  category: "文章分类",
  status: "发布状态",
  featured: "重点展示",
  buttonText: "按钮文字",
  imageAlt: "图片替代文字",
  number: "序号",
  value: "数值",
  suffix: "数值后缀",
  unit: "单位",
  label: "说明文字",
  title: "标题",
  description: "描述",
  body: "正文",
  alt: "替代文字",
  href: "链接",
  year: "序号 / 年份",
  mediaKind: "媒体类型",
  src: "媒体地址",
  image: "图片地址",
};

function StructuredRepeaterEditor({
  fieldLabel,
  items,
  onChange,
}: {
  fieldLabel: string;
  items: Record<string, unknown>[];
  onChange(items: Record<string, unknown>[]): void;
}) {
  const hasMedia = items.some((item) =>
    typeof item.src === "string" || typeof item.image === "string"
  );
  function update(index: number, changes: Record<string, unknown>) {
    onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, ...changes } : item));
  }
  function move(index: number, offset: -1 | 1) {
    const target = index + offset;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-neutral-600">{fieldLabel}</p>
      {hasMedia && items.length > 1 ? (
        <section aria-label={`${fieldLabel}媒体快速替换`} className="rounded-lg border border-[#76B900]/35 bg-lime-50/60 p-3">
          <div className="mb-3 flex items-center justify-between gap-3">
            <strong className="text-xs text-neutral-800">
              {items.length === 4 ? "四张图片可分别替换" : `共 ${items.length} 个媒体位，可分别替换`}
            </strong>
            <span className="text-[11px] text-neutral-500">替换一张不会影响其他图片</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {items.map((item, index) => {
              const mediaKey = typeof item.src === "string" ? "src" : typeof item.image === "string" ? "image" : null;
              if (!mediaKey) return null;
              const mediaKind: LibraryMediaKind = item.mediaKind === "video" ? "video" : "image";
              return (
                <MediaAssetPicker
                  key={`${mediaKey}-${index}`}
                  label={`从媒体库替换第 ${index + 1} ${mediaKind === "video" ? "个视频" : "张图片"}`}
                  kind={mediaKind}
                  onSelect={(media) => update(index, {
                    [mediaKey]: media.url,
                    ...(Object.hasOwn(item, "alt") && media.altText ? { alt: media.altText } : {}),
                    ...(Object.hasOwn(item, "imageAlt") && media.altText ? { imageAlt: media.altText } : {}),
                  })}
                />
              );
            })}
          </div>
        </section>
      ) : null}
      {items.map((item, index) => {
        const mediaKey = typeof item.src === "string" ? "src" : typeof item.image === "string" ? "image" : null;
        const mediaKind: LibraryMediaKind = item.mediaKind === "video" ? "video" : "image";
        return (
          <div
            key={index}
            data-testid={hasMedia ? "media-repeater-item" : "structured-repeater-item"}
            className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="text-xs">第 {index + 1} 项</strong>
              <div className="flex gap-1">
                <button type="button" aria-label={`上移第 ${index + 1} 项`} disabled={index === 0} onClick={() => move(index, -1)} className="rounded border bg-white p-1 disabled:opacity-30"><ArrowUp size={14} /></button>
                <button type="button" aria-label={`下移第 ${index + 1} 项`} disabled={index === items.length - 1} onClick={() => move(index, 1)} className="rounded border bg-white p-1 disabled:opacity-30"><ArrowDown size={14} /></button>
                <button type="button" aria-label={`移除第 ${index + 1} 项`} disabled={items.length === 1} onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))} className="rounded border border-red-200 bg-white p-1 text-red-700 disabled:opacity-30"><Trash2 size={14} /></button>
              </div>
            </div>
            {Object.entries(item).map(([key, value]) => {
              if (key === mediaKey) return null;
              if (key === "status" && typeof value === "string") return (
                <label key={key} className="block text-xs">发布状态
                  <select aria-label={`第 ${index + 1} 项 发布状态`} value={value} onChange={(event) => update(index, { status: event.target.value })} className="mt-1 h-9 w-full rounded border bg-white px-2">
                    <option value="draft">草稿（前台隐藏）</option>
                    <option value="published">已发布（需真实链接）</option>
                  </select>
                </label>
              );
              if (key === "mediaKind" && typeof value === "string") return (
                <label key={key} className="block text-xs">媒体类型
                  <select aria-label={`第 ${index + 1} 项 媒体类型`} value={value} onChange={(event) => update(index, { mediaKind: event.target.value })} className="mt-1 h-9 w-full rounded border bg-white px-2">
                    <option value="image">图片</option><option value="video">视频</option>
                  </select>
                </label>
              );
              const label = repeaterFieldLabels[key] ?? key;
              const multiline = !["href", "src", "image", "focus", "mediaKind", "status"].includes(key);
              if (typeof value === "boolean") return (
                <label key={key} className="flex items-center gap-2 text-xs">
                  <input
                    aria-label={`第 ${index + 1} 项 ${label}`}
                    type="checkbox"
                    checked={value}
                    onChange={(event) => update(index, { [key]: event.target.checked })}
                  />
                  {label}
                </label>
              );
              if (typeof value === "number") return (
                <label key={key} className="block text-xs">{label}
                  <input
                    aria-label={`第 ${index + 1} 项 ${label}`}
                    type="number"
                    value={value}
                    onChange={(event) => update(index, { [key]: event.target.valueAsNumber })}
                    className="mt-1 h-9 w-full rounded border bg-white px-2"
                  />
                </label>
              );
              if (typeof value !== "string") return null;
              return (
                <label key={key} className="block text-xs">{label}
                  {multiline ? (
                    <textarea aria-label={`第 ${index + 1} 项 ${label}`} value={value} rows={2} onChange={(event) => update(index, { [key]: event.target.value })} className="mt-1 w-full rounded border bg-white px-2 py-1.5" />
                  ) : (
                    <input aria-label={`第 ${index + 1} 项 ${label}`} value={value} onChange={(event) => update(index, { [key]: event.target.value })} className="mt-1 h-9 w-full rounded border bg-white px-2" />
                  )}
                </label>
              );
            })}
            {mediaKey ? (
              <div className="space-y-2">
                <label className="block text-xs">{repeaterFieldLabels[mediaKey]}
                  <input aria-label={`第 ${index + 1} 项 ${repeaterFieldLabels[mediaKey]}`} value={String(item[mediaKey] ?? "")} onChange={(event) => update(index, { [mediaKey]: event.target.value })} className="mt-1 h-9 w-full rounded border bg-white px-2" />
                </label>
                <MediaAssetPicker
                  label={`替换第 ${index + 1} 项${mediaKind === "video" ? "视频" : "图片"}`}
                  kind={mediaKind}
                  onSelect={(media) => update(index, {
                    [mediaKey]: media.url,
                    ...(Object.hasOwn(item, "alt") && media.altText ? { alt: media.altText } : {}),
                    ...(Object.hasOwn(item, "imageAlt") && media.altText ? { imageAlt: media.altText } : {}),
                  })}
                />
              </div>
            ) : null}
          </div>
        );
      })}
      <button
        type="button"
        aria-label={hasMedia ? "添加媒体项目" : "添加项目"}
        onClick={() => onChange([...items, clone(items.at(-1) ?? {})])}
        className="w-full rounded border border-dashed px-3 py-2 text-xs font-semibold hover:border-[#76B900]"
      >
        + 添加项目
      </button>
    </div>
  );
}

function LayerRow({
  node,
  index,
  selected,
  onSelect,
  onMove,
  onUp,
  onDown,
  onDelete,
}: {
  node: PageNode;
  index: number;
  selected: boolean;
  onSelect(): void;
  onMove(from: number, to: number): void;
  onUp(): void;
  onDown(): void;
  onDelete(): void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const definition = getComponentDefinition(node.type);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const cleanupDrag = draggable({
      element,
      getInitialData: () => ({ index }),
    });
    const cleanupDrop = dropTargetForElements({
      element,
      getData: () => ({ index }),
      onDrop: ({ source }) => {
        const from = source.data.index;
        if (typeof from === "number") onMove(from, index);
      },
    });
    return () => {
      cleanupDrag();
      cleanupDrop();
    };
  }, [index, onMove]);
  const label = definition?.label ?? node.type;
  return (
    <li
      ref={ref}
      data-testid="page-layer"
      className={`group flex items-center gap-1 rounded-lg border px-2 py-2 ${selected ? "border-[#76B900] bg-lime-50" : "border-transparent hover:border-neutral-200 hover:bg-neutral-50"}`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-label={`选择 ${label}`}
        className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm"
      >
        <span className="cursor-grab text-neutral-400">⋮⋮</span>
        <span className="truncate font-medium">{label}</span>
      </button>
      <button
        type="button"
        onClick={onUp}
        aria-label={`上移 ${label}`}
        className="rounded p-1 text-neutral-500 hover:bg-white"
      >
        <ArrowUp size={15} />
      </button>
      <button
        type="button"
        onClick={onDown}
        aria-label={`下移 ${label}`}
        className="rounded p-1 text-neutral-500 hover:bg-white"
      >
        <ArrowDown size={15} />
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`删除 ${label}`}
        className="rounded p-1 text-red-600 hover:bg-red-50"
      >
        <Trash2 size={15} />
      </button>
    </li>
  );
}

function FieldEditor({
  definition,
  node,
  onChange,
}: {
  definition: ComponentDefinition;
  node: PageNode;
  onChange(content: Record<string, unknown>): void;
}) {
  const content = node.content as Record<string, unknown>;
  return (
    <div className="space-y-4">
      {definition.editorFields.map((field) => {
        const value = content[field.key];
        // Media slots are backed by the existing protected MediaAsset library.
        // Persist a stable /api/media/id path instead of a temporary signed preview URL.
        const fieldIsMedia = field.kind === "url" && (
          ["src", "image", "poster", "backgroundImage", "backgroundVideo", "videoSrc", "desktopImage", "mobileImage", "tabletImage", "featureImage", "mapImage"].includes(field.key)
        );
        const kind: LibraryMediaKind = ["videoSrc", "backgroundVideo"].includes(field.key) || (node.type === "VIDEO" && field.key === "src") ? "video" : "image";
        const structuredArray = Array.isArray(value) && value.length > 0 && value.every((entry) =>
          entry &&
          typeof entry === "object" &&
          !Array.isArray(entry) &&
          Object.values(entry).every((item) =>
            item === null || ["string", "number", "boolean"].includes(typeof item)
          )
        );
        if ((field.kind === "json" || field.kind === "list") && structuredArray) {
          return (
            <StructuredRepeaterEditor
              key={field.key}
              fieldLabel={field.label}
              items={value as Record<string, unknown>[]}
              onChange={(items) => onChange({ ...content, [field.key]: items })}
            />
          );
        }
        if (field.kind === "json" || field.kind === "list")
          return (
            <label key={field.key} className="block">
              <span className="text-xs font-semibold text-neutral-600">
                {field.label}
              </span>
              <textarea
                aria-label={field.label}
                defaultValue={
                  field.kind === "list" &&
                  Array.isArray(value) &&
                  value.every((item) => typeof item === "string")
                    ? value.join("\n")
                    : JSON.stringify(value, null, 2)
                }
                onBlur={(event) => {
                  try {
                    const next =
                      field.kind === "list"
                        ? event.target.value.split("\n").filter(Boolean)
                        : JSON.parse(event.target.value);
                    onChange({ ...content, [field.key]: next });
                  } catch {
                    /* keep last valid content */
                  }
                }}
                rows={5}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-xs"
              />
            </label>
          );
        return (
          <label key={field.key} className="block">
            <span className="text-xs font-semibold text-neutral-600">
              {field.label}
            </span>
            {field.kind === "boolean" ? (
              <input
                aria-label={field.label}
                type="checkbox"
                checked={Boolean(value)}
                onChange={(event) => onChange({ ...content, [field.key]: event.target.checked })}
                className="mt-2 size-4 accent-[#76B900]"
              />
            ) : node.type === "MEDIA_HERO" && ["layout","mediaKind","mediaSide"].includes(field.key) ? (
              <select
                aria-label={field.label}
                value={String(value ?? "")}
                onChange={(event) => onChange({ ...content, [field.key]: event.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm"
              >
                {(field.key === "layout"
                  ? [{ value: "full", label: "全幅主视觉" }, { value: "split", label: "左右图文" }]
                  : field.key === "mediaKind"
                    ? [{ value: "image", label: "图片" }, { value: "video", label: "视频" }]
                    : [{ value: "right", label: "图片在右" }, { value: "left", label: "图片在左" }]
                ).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            ) : field.kind === "textarea" || field.kind === "text" ? (
              <textarea
                aria-label={field.label}
                value={String(value ?? "")}
                onChange={(event) =>
                  onChange({ ...content, [field.key]: event.target.value })
                }
                rows={field.kind === "textarea" ? 4 : 2}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              />
            ) : (
              <input
                aria-label={field.label}
                type={field.kind === "number" ? "number" : "text"}
                value={String(value ?? "")}
                onChange={(event) =>
                  onChange({
                    ...content,
                    [field.key]:
                      field.kind === "number"
                        ? Number(event.target.value)
                        : event.target.value,
                  })
                }
                className="mt-1 h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm"
              />
            )}
            {fieldIsMedia ? (
              <div className="mt-2">
                <MediaAssetPicker
                  kind={kind}
                  onSelect={(media) => {
                    const nextContent: Record<string, unknown> = { ...content, [field.key]: media.url };
                    if (kind === "image") {
                      const altField = field.key === "mapImage"
                        ? "mapImageAlt"
                        : ["image", "featureImage"].includes(field.key)
                          ? (Object.hasOwn(content, `${field.key}Alt`) ? `${field.key}Alt` : Object.hasOwn(content, "imageAlt") ? "imageAlt" : "alt")
                        : field.key === "src" ? "alt" : null;
                      if (altField && (Object.hasOwn(content, altField) || (field.key === "mapImage" && media.altText))) {
                        nextContent[altField] = media.altText || nextContent[altField];
                      }
                    }
                    onChange(nextContent);
                  }}
                />
              </div>
            ) : null}
          </label>
        );
      })}
    </div>
  );
}

export function PageBuilder({
  page,
  canPublish,
  onPersist,
  categoryOptions = [],
  productOptions = [],
  initialSelectedId,
  mode = "generic",
  categoryContext,
}: {
  page: BuilderPage;
  canPublish: boolean;
  onPersist?: Persist;
  categoryOptions?: ProductExplorerCategoryOption[];
  productOptions?: ProductExplorerProductOption[];
  initialSelectedId?: string;
  mode?: "generic" | "category";
  categoryContext?: CategoryPageRenderContext;
}) {
  const isCategoryPage = mode === "category" || page.slug.startsWith("series-");
  const [document, setDocument] = useState(() =>
    clone(isCategoryPage ? page.document : ensureSixAboutDeliveryProcesses(page.document)),
  );
  const [templateChoice, setTemplateChoice] = useState("home");
  const isManagedProductsPage = page.slug === "products";
  const [past, setPast] = useState<PageDocument[]>([]);
  const [future, setFuture] = useState<PageDocument[]>([]);
  const [selectedId, setSelectedId] = useState(
    page.document.nodes.some((node) => node.id === initialSelectedId)
      ? initialSelectedId ?? ""
      : page.document.nodes.find((node) => node.type === "PRODUCT_DETAIL_PAGE")?.id
        ?? page.document.nodes[0]?.id
        ?? "",
  );
  const [device, setDevice] = useState<Device>("desktop");
  const [version, setVersion] = useState(page.version);
  const [status, setStatus] = useState(page.status);
  const [message, setMessage] = useState("所有更改已保存");
  const [dirty, setDirty] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [textElementKey, setTextElementKey] = useState("");
  const [versions, setVersions] = useState<
    Array<{
      version: number;
      action: string;
      createdAt: string;
      createdBy: { name: string };
    }>
  >([]);
  const versionRef = useRef(page.version);
  const editRevisionRef = useRef(0);
  const savedRevisionRef = useRef(0);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  const operationEpochRef = useRef(0);

  useEffect(() => {
    if (onPersist) return;
    let cancelled = false;

    void fetch(`/api/admin/pages/${page.id}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return null;
        return response.json() as Promise<{
          version: number;
          status: BuilderPage["status"];
          draftContent: unknown;
        }>;
      })
      .then((latest) => {
        if (
          cancelled
          || !latest
          || latest.version <= versionRef.current
          || editRevisionRef.current !== savedRevisionRef.current
        ) return;

        const parsed = pageDocumentSchema.safeParse(latest.draftContent);
        if (!parsed.success) return;
        const latestDocument = clone(
          isCategoryPage
            ? parsed.data
            : ensureSixAboutDeliveryProcesses(materializeLaserDocument(materializePremiumShearDocument(parsed.data))),
        );

        operationEpochRef.current += 1;
        versionRef.current = latest.version;
        editRevisionRef.current = 0;
        savedRevisionRef.current = 0;
        setDocument(latestDocument);
        setVersion(latest.version);
        setStatus(latest.status);
        setDirty(false);
        setPast([]);
        setFuture([]);
        setSelectedId((current) => latestDocument.nodes.some((node) => node.id === current)
          ? current
          : latestDocument.nodes.find((node) => node.type === "PRODUCT_DETAIL_PAGE")?.id
            ?? latestDocument.nodes[0]?.id
            ?? "");
        setMessage("已载入最新草稿");
      })
      .catch(() => {
        // Keep the server-rendered draft usable when the freshness check is unavailable.
      });

    return () => {
      cancelled = true;
    };
  }, [isCategoryPage, onPersist, page.id]);

  const selectedIndex = document.nodes.findIndex(
    (node) => node.id === selectedId,
  );
  const selected = document.nodes[selectedIndex];
  const selectedDefinition = selected
    ? getComponentDefinition(selected.type)
    : undefined;
  const isUnifiedProductDetailPage = document.nodes.some(
    (node) => node.type === "PRODUCT_DETAIL_PAGE",
  );
  const selectedProductDetail = selected?.type === "PRODUCT_DETAIL_PAGE"
    ? productDetailPageContentSchema.safeParse(selected.content)
    : null;
  const productInput = selected?.type === "PRODUCT_DETAIL_PAGE"
    ? qc11kInputs.get(selected) ?? selectedProductDetail?.data
    : undefined;
  const editableTextKeys = selected
    ? Object.entries(selected.content as Record<string, unknown>)
        .filter(([, value]) => typeof value === "string")
        .map(([key]) => key)
        .filter((key) => !/(href|src|image|alt|poster|url)$/i.test(key))
    : [];
  const activeTextKey = editableTextKeys.includes(textElementKey)
    ? textElementKey
    : (editableTextKeys[0] ?? "");
  const activeTextStyle = activeTextKey
    ? (device === "desktop"
        ? selected?.textStyles?.[activeTextKey]
        : selected?.responsiveTextStyles?.[device]?.[activeTextKey]) ?? {}
    : {};

  const commit = useCallback(
    (next: PageDocument, nextSelectedId?: string) => {
      editRevisionRef.current += 1;
      setPast((items) => [...items.slice(-49), document]);
      setDocument(next);
      setFuture([]);
      setDirty(true);
      setStatus("DRAFT");
      setMessage("有未保存更改");
      if (nextSelectedId !== undefined) setSelectedId(nextSelectedId);
    },
    [document],
  );
  const move = useCallback(
    (from: number, to: number) => {
      if (
        from === to ||
        from < 0 ||
        to < 0 ||
        from >= document.nodes.length ||
        to >= document.nodes.length
      )
        return;
      const nodes = [...document.nodes];
      const [item] = nodes.splice(from, 1);
      nodes.splice(to, 0, item);
      commit({ ...document, nodes });
    },
    [commit, document],
  );

  const persist = useCallback(
    (mode: "manual" | "auto") => {
      for (const node of document.nodes) {
        if (node.type !== "PRODUCT_DETAIL_PAGE" || !qc11kInputs.has(node)) continue;
        const result = productDetailPageContentSchema.safeParse(node.content);
        if (!result.success) {
          setMessage("请补全或检查该字段后保存 · " + result.error.issues[0].path.join("."));
          return Promise.resolve(undefined);
        }
      }
      const requestedRevision = editRevisionRef.current;
      const requestedDocument = clone(document);
      const requestedEpoch = operationEpochRef.current;
      setMessage(mode === "auto" ? "正在自动保存…" : "正在保存…");
      const task = saveQueueRef.current.then(async () => {
        if (requestedEpoch !== operationEpochRef.current) return undefined;
        if (savedRevisionRef.current >= requestedRevision) {
          setMessage(mode === "auto" ? "已自动保存" : "草稿已保存");
          return versionRef.current;
        }
        try {
          const requestVersion = versionRef.current;
          const result = onPersist
            ? await onPersist({
                document: requestedDocument,
                version: requestVersion,
                mode,
              })
            : await fetch(`/api/admin/pages/${page.id}`, {
                method: "PATCH",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  version: requestVersion,
                  document: requestedDocument,
                }),
              }).then(async (response) => {
                const body = await response.json();
                if (!response.ok) throw new Error(body.message ?? "保存失败");
                return body as { version: number };
              });
          const savedVersion = result?.version ?? requestVersion;
          if (result?.version) {
            versionRef.current = result.version;
          }
          if (requestedEpoch !== operationEpochRef.current) return savedVersion;
          if (result?.version) {
            setVersion(result.version);
          }
          savedRevisionRef.current = Math.max(
            savedRevisionRef.current,
            requestedRevision,
          );
          const hasNewerChanges =
            editRevisionRef.current > savedRevisionRef.current;
          setDirty(hasNewerChanges);
          setMessage(
            hasNewerChanges
              ? "有未保存更改"
              : mode === "auto"
                ? "已自动保存"
                : "草稿已保存",
          );
          return savedVersion;
        } catch (error) {
          setMessage(error instanceof Error ? error.message : "保存失败");
          return undefined;
        }
      });
      saveQueueRef.current = task.then(
        () => undefined,
        () => undefined,
      );
      return task;
    },
    [document, onPersist, page.id],
  );

  useEffect(() => {
    if (!dirty || onPersist) return;
    const timer = window.setTimeout(() => void persist("auto"), 2_000);
    return () => window.clearTimeout(timer);
  }, [dirty, onPersist, persist]);

  function add(definition: ComponentDefinition) {
    const node = isCategoryPage ? createCategoryBuilderNode(definition, document) : {
      id: createId(definition.type),
      type: definition.type,
      content: clone(definition.defaultContent),
      ...(["PRODUCT_EXPLORER", "PRODUCT_SEARCH", "PRODUCT_SELECTION_CENTER", "FEATURED_MACHINES", "PRODUCT_APPLICATIONS", "PRODUCT_PRODUCTION_SOLUTIONS", "PRODUCT_ENGINEERING_SUPPORT", "PRODUCT_INQUIRY"].includes(definition.type) ? { placement: "REPLACE_LEGACY" as const } : {}),
    } as PageNode;
    commit({ ...document, nodes: [...document.nodes, node] }, node.id);
  }
  function duplicate() {
    if (!selected) return;
    if (isCategoryPage && ["CATEGORY_HERO", "CATEGORY_STICKY_NAV"].includes(selected.type)) return;
    const copy = { ...clone(selected), id: createId(selected.type) };
    if (isCategoryPage) {
      const definition = getComponentDefinition(copy.type);
      if (definition) {
        const generated = createCategoryBuilderNode(definition, document);
        const original = copy.content as Record<string, unknown>;
        const generatedContent = generated.content as Record<string, unknown>;
        copy.content = { ...original, anchorId: generatedContent.anchorId } as PageNode["content"];
      }
    }
    const nodes = [...document.nodes];
    nodes.splice(selectedIndex + 1, 0, copy);
    commit({ ...document, nodes }, copy.id);
  }
  function removeNode(target: PageNode) {
    const definition = getComponentDefinition(target.type);
    const label = definition?.label ?? target.type;
    if (!window.confirm(`确定删除「${label}」模块吗？删除后可在保存前撤销，已发布版本也可从历史恢复。`)) return;
    const targetIndex = document.nodes.findIndex((node) => node.id === target.id);
    const nodes = document.nodes.filter((node) => node.id !== target.id);
    commit(
      { ...document, nodes },
      nodes[Math.min(targetIndex, nodes.length - 1)]?.id ?? "",
    );
  }
  function remove() {
    if (selected) removeNode(selected);
  }
  function undo() {
    const previous = past.at(-1);
    if (!previous) return;
    editRevisionRef.current += 1;
    setFuture((items) => [document, ...items]);
    setDocument(previous);
    setPast((items) => items.slice(0, -1));
    setDirty(true);
    setSelectedId(previous.nodes[0]?.id ?? "");
  }
  function redo() {
    const next = future[0];
    if (!next) return;
    editRevisionRef.current += 1;
    setPast((items) => [...items, document]);
    setDocument(next);
    setFuture((items) => items.slice(1));
    setDirty(true);
    setSelectedId(next.nodes[0]?.id ?? "");
  }
  async function publish() {
    setMessage("正在发布…");
    try {
      const publishVersion = dirty ? await persist("manual") : version;
      if (!publishVersion) return;
      const response = await fetch(`/api/admin/pages/${page.id}/publish`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ version: publishVersion }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message ?? "发布失败");
      versionRef.current = body.version;
      setVersion(body.version);
      setStatus("PUBLISHED");
      setMessage("已发布到前台");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "发布失败");
    }
  }
  async function openHistory() {
    setHistoryOpen(true);
    const response = await fetch(`/api/admin/pages/${page.id}/versions`);
    if (response.ok) setVersions(await response.json());
  }
  async function rollback(targetVersion: number) {
    operationEpochRef.current += 1;
    setMessage("正在恢复历史版本…");
    await saveQueueRef.current;
    const response = await fetch(`/api/admin/pages/${page.id}/rollback`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ version: versionRef.current, targetVersion }),
    });
    const body = await response.json();
    if (!response.ok) {
      setMessage(body.message ?? "回滚失败");
      return;
    }
    setDocument(body.draftContent);
    editRevisionRef.current += 1;
    savedRevisionRef.current = editRevisionRef.current;
    versionRef.current = body.version;
    setVersion(body.version);
    setStatus("DRAFT");
    setDirty(false);
    setSelectedId(body.draftContent.nodes[0]?.id ?? "");
    setHistoryOpen(false);
    setMessage(`已恢复 v${targetVersion} 为新草稿`);
  }

  function applyTemplate() {
    const preset = { ...INDUSTRIAL_PAGE_TEMPLATES, ...HARSLE_LAYOUT_TEMPLATES }[templateChoice];
    if (!preset) return;
    if (!window.confirm("替换当前草稿全部模块？建议先保存当前版本，发布后仍可从历史版本恢复。")) return;
    const next = clone(preset.document);
    commit(next, next.nodes[0]?.id ?? "");
    setMessage(`已应用「${preset.label}」，请按实际产品资料编辑后保存。`);
  }

  const groups = useMemo(
    () => isCategoryPage
      ? [{ group: "产品类目", definitions: getCategoryModuleDefinitions(document) }]
      : ["基础", "外贸业务", "营销"].map((group) => ({
        group,
        definitions: componentRegistry.filter((item) => item.group === group),
      })),
    [document, isCategoryPage],
  );
  const canvasWidth =
    device === "desktop" ? "100%" : device === "tablet" ? "768px" : "390px";
  const previewDocument = useMemo<PageDocument>(
    () => ({
      ...document,
      nodes: document.nodes.map((node) => ({
        ...node,
        style:
          device === "desktop"
            ? node.style
            : { ...node.style, ...node.responsive?.[device] },
        textStyles:
          device === "desktop"
            ? node.textStyles
            : { ...node.textStyles, ...node.responsiveTextStyles?.[device] },
      })),
    }),
    [device, document],
  );
  const activeStyle = selected
    ? device === "desktop"
      ? (selected.style ?? {})
      : (selected.responsive?.[device] ?? {})
    : {};
  function updateStyle(changes: Partial<PageStyle>) {
    if (!selected) return;
    const nodes = [...document.nodes];
    nodes[selectedIndex] =
      device === "desktop"
        ? { ...selected, style: { ...selected.style, ...changes } }
        : {
            ...selected,
            responsive: {
              ...selected.responsive,
              [device]: { ...selected.responsive?.[device], ...changes },
            },
          };
    commit({ ...document, nodes });
  }
  function updateTextStyle(changes: Partial<PageTextStyle>) {
    if (!selected || !activeTextKey) return;
    const nodes = [...document.nodes];
    nodes[selectedIndex] = device === "desktop"
      ? {
          ...selected,
          textStyles: {
            ...selected.textStyles,
            [activeTextKey]: {
              ...selected.textStyles?.[activeTextKey],
              ...changes,
            },
          },
        }
      : {
          ...selected,
          responsiveTextStyles: {
            ...selected.responsiveTextStyles,
            [device]: {
              ...selected.responsiveTextStyles?.[device],
              [activeTextKey]: {
                ...selected.responsiveTextStyles?.[device]?.[activeTextKey],
                ...changes,
              },
            },
          },
        };
    commit({ ...document, nodes });
  }

  return (
    <div className="-m-4 min-h-[calc(100vh-4rem)] bg-[#ECEFF1] sm:-m-6 lg:-m-8">
      {isUnifiedProductDetailPage ? (
        <div className="border-b border-neutral-200 bg-lime-50 px-4 py-3 text-sm font-medium text-[#385600]">
          产品详情页已按固定模块管理。从下方模块标签直接修改文字、图片和参数。
        </div>
      ) : isManagedProductsPage ? (
        <div className="border-b border-neutral-200 bg-lime-50 px-4 py-3 text-sm font-medium text-[#385600]">
          产品总页模块已与前台同步，请直接从页面结构选择模块进行编辑。
        </div>
      ) : isCategoryPage ? (
        <div className="border-b border-neutral-200 bg-lime-50 px-4 py-3 text-sm font-medium text-[#385600]">
          产品类目页面使用独立草稿与发布版本；吸顶导航会根据已显示模块自动更新。
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3 border-b border-neutral-200 bg-white px-4 py-2">
          <label htmlFor="industrial-template-select" className="text-xs font-semibold text-neutral-600">页面模板</label>
          <select id="industrial-template-select" value={templateChoice} onChange={(event) => setTemplateChoice(event.target.value)} className="h-9 rounded border border-neutral-300 px-2 text-sm">
            {Object.entries({ ...INDUSTRIAL_PAGE_TEMPLATES, ...HARSLE_LAYOUT_TEMPLATES }).map(([key, preset]) => <option key={key} value={key}>{preset.label}</option>)}
          </select>
          <button type="button" onClick={applyTemplate} className="rounded border border-neutral-300 px-3 py-2 text-xs font-semibold hover:border-[#76B900]">应用模板到草稿</button>
          <label className="flex items-center gap-2 text-xs font-semibold text-neutral-600">
            前台呈现
            <select
              aria-label="前台呈现模式"
              value={document.renderMode ?? "AUGMENT_LEGACY"}
              onChange={(event) => commit({
                ...document,
                renderMode: event.target.value as PageDocument["renderMode"],
              })}
              className="h-9 rounded border border-neutral-300 px-2 text-sm"
            >
              <option value="AUGMENT_LEGACY">兼容旧页面并插入模块</option>
              <option value="REPLACE_LEGACY">CMS 模块整页接管</option>
            </select>
          </label>
          <span className="text-xs text-neutral-500">模块可继续增加、排序、复制、删除；应用模板不会自动发布。</span>
        </div>
      )}
      <header className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 bg-white px-4 py-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-semibold">{page.name}</h1>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${status === "PUBLISHED" ? "bg-lime-100 text-lime-800" : "bg-amber-100 text-amber-800"}`}
            >
              {status === "PUBLISHED" ? "已发布" : "草稿"}
            </span>
          </div>
          <p className="text-xs text-neutral-500">
            /{page.slug === "home" ? "" : page.slug} · v{version} · {message}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            aria-label="撤销"
            disabled={!past.length}
            onClick={undo}
            className="rounded-lg p-2 hover:bg-neutral-100 disabled:opacity-30"
          >
            <Undo2 size={18} />
          </button>
          <button
            type="button"
            aria-label="重做"
            disabled={!future.length}
            onClick={redo}
            className="rounded-lg p-2 hover:bg-neutral-100 disabled:opacity-30"
          >
            <Redo2 size={18} />
          </button>
          <div className="mx-1 h-6 w-px bg-neutral-200" />
          {(["desktop", "tablet", "mobile"] as Device[]).map((item) => {
            const Icon =
              item === "desktop"
                ? Monitor
                : item === "tablet"
                  ? Laptop
                  : Smartphone;
            const label =
              item === "desktop"
                ? "桌面预览"
                : item === "tablet"
                  ? "平板预览"
                  : "手机预览";
            return (
              <button
                key={item}
                type="button"
                aria-label={label}
                onClick={() => setDevice(item)}
                className={`rounded-lg p-2 ${device === item ? "bg-[#0B0D10] text-white" : "hover:bg-neutral-100"}`}
              >
                <Icon size={18} />
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              void (async () => {
                if (dirty) {
                  const savedVersion = await persist("manual");
                  if (!savedVersion) return;
                }
                window.open(`/admin/pages/${page.id}/preview`, "_blank", "noopener,noreferrer");
              })();
            }}
            className="ml-2 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold"
          >
            独立预览
          </button>
          <button
            type="button"
            onClick={() => void openHistory()}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold"
          >
            <History size={16} />
            历史
          </button>
          <button
            type="button"
            onClick={() => void persist("manual")}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold"
          >
            <Save size={16} />
            保存草稿
          </button>
          {page.slug === "home" ? (
            <Link href="/admin/navigation" className="inline-flex items-center rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold">
              编辑 Footer
            </Link>
          ) : null}
          {canPublish ? (
            <button
              type="button"
              onClick={() => void publish()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#76B900] px-4 py-2 text-sm font-semibold text-[#0B0D10]"
            >
              <Check size={16} />
              发布
            </button>
          ) : null}
        </div>
      </header>
      <div className={`grid min-h-[calc(100vh-8rem)] ${isUnifiedProductDetailPage
        ? "lg:grid-cols-[minmax(420px,560px)_minmax(0,1fr)]"
        : "xl:grid-cols-[290px_minmax(0,1fr)_320px]"
      }`}>
        <aside
          role="region"
          aria-label="组件库与页面结构"
          className={isUnifiedProductDetailPage ? "hidden" : "order-1 border-r border-neutral-200 bg-white p-4"}
        >
          <div className="max-h-[45vh] overflow-y-auto border-b border-neutral-200 pb-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              组件库
            </h2>
            {isManagedProductsPage ? (
              <p className="mt-3 text-xs leading-5 text-neutral-500">仅保留与产品总页前台一致的正式模块，避免旧模板或重复模块再次进入页面。</p>
            ) : groups.map(({ group, definitions }) => (
              <div key={group} className="mt-4">
                <p className="text-xs font-semibold text-neutral-500">
                  {group}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {definitions.map((definition) => (
                    <button
                      key={definition.type}
                      type="button"
                      aria-label={`添加 ${definition.label}`}
                      onClick={() => add(definition)}
                      className="flex min-h-16 flex-col items-start justify-between rounded-lg border border-neutral-200 p-2 text-left text-xs hover:border-[#76B900] hover:bg-lime-50"
                    >
                      <Plus size={14} />
                      <span className="font-semibold">{definition.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="pt-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              页面结构
            </h2>
            <ul aria-label="页面结构" className="mt-2 space-y-1">
              {document.nodes.map((node, index) => (
                <LayerRow
                  key={node.id}
                  node={node}
                  index={index}
                  selected={node.id === selectedId}
                  onSelect={() => setSelectedId(node.id)}
                  onMove={move}
                  onUp={() => move(index, Math.max(0, index - 1))}
                  onDown={() =>
                    move(index, Math.min(document.nodes.length - 1, index + 1))
                  }
                  onDelete={() => removeNode(node)}
                />
              ))}
            </ul>
          </div>
        </aside>
        <section aria-label="页面画布" className="order-2 overflow-auto p-4 sm:p-6">
          <div className="mb-3 flex items-center justify-between text-xs text-neutral-500">
            <span>
              {device === "desktop"
                ? "Desktop · 自适应"
                : device === "tablet"
                  ? "Tablet · 768px"
                  : "Mobile · 390px"}
            </span>
            <span>真实响应式画布</span>
          </div>
          <div
            data-testid="page-canvas"
            data-device={device}
            className="mx-auto min-h-[720px] overflow-hidden bg-white shadow-[0_20px_60px_rgba(0,0,0,0.12)] transition-[width] duration-300"
            style={{ width: canvasWidth, maxWidth: "100%" }}
          >
            <style>{previewSimulationCss}</style>
            {isCategoryPage && categoryContext
              ? <CategoryPageTemplate document={previewDocument} context={categoryContext} />
              : <PageRenderer document={previewDocument} />}
          </div>
        </section>
        <aside
          role="region"
          aria-label="组件属性"
          className={isUnifiedProductDetailPage
            ? "order-1 border-r border-neutral-200 bg-white p-4 sm:p-6 lg:sticky lg:top-32 lg:max-h-[calc(100vh-8rem)] lg:self-start lg:overflow-y-auto"
            : "order-3 border-l border-neutral-200 bg-white p-4"
          }
        >
          {selected && selectedDefinition ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-neutral-500">当前组件</p>
                  <h2 className="mt-1 font-semibold">
                    {selectedDefinition.label}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-neutral-500">
                    {selectedDefinition.description}
                  </p>
                </div>
                <ChevronRight size={18} className="text-neutral-400" />
              </div>
              {!isUnifiedProductDetailPage ? <div className={`mt-4 grid gap-2 ${isManagedProductsPage ? "grid-cols-1" : "grid-cols-3"}`}>
                {!isManagedProductsPage ? <>
                  <button
                    type="button"
                    aria-label="复制当前组件"
                    onClick={duplicate}
                    disabled={isCategoryPage && ["CATEGORY_HERO", "CATEGORY_STICKY_NAV"].includes(selected.type)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Copy size={14} />
                    复制
                  </button>
                  <button
                    type="button"
                    aria-label={selected.style?.visible === false ? "恢复当前组件" : "隐藏当前组件"}
                    onClick={() => updateStyle({ visible: selected.style?.visible === false })}
                    className="inline-flex items-center justify-center rounded-lg border px-2 py-2 text-xs font-semibold"
                  >
                    {selected.style?.visible === false ? "恢复" : "隐藏"}
                  </button>
                </> : null}
                <button
                  type="button"
                  aria-label="删除当前组件"
                  onClick={remove}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700"
                >
                  <Trash2 size={14} />
                  删除
                </button>
              </div> : null}
              {editableTextKeys.length ? (
                <div className="mt-6 border-t pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">单独文字样式</h3>
                  <label className="mt-4 block text-xs">文字元素
                    <select aria-label="文字元素" value={activeTextKey} onChange={(event) => setTextElementKey(event.target.value)} className="mt-1 h-9 w-full rounded border px-2">
                      {editableTextKeys.map((key) => <option key={key} value={key}>{selectedDefinition.editorFields.find((field) => field.key === key)?.label ?? key}</option>)}
                    </select>
                  </label>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <label className="col-span-2 text-xs">颜色<div className="mt-1 flex gap-2"><input type="color" aria-label="单独文字颜色" value={activeTextStyle.color ?? "#1D1D1F"} onChange={(event) => updateTextStyle({ color: event.target.value })} className="h-9 w-12 rounded border" /><input aria-label="单独文字 HEX" value={activeTextStyle.color ?? ""} placeholder="#1D1D1F" onChange={(event) => updateTextStyle({ color: event.target.value || undefined })} className="h-9 min-w-0 flex-1 rounded border px-2" /></div></label>
                    <label className="text-xs">字号<input aria-label="单独文字字号" type="number" min="10" max="96" value={activeTextStyle.fontSize ?? ""} onChange={(event) => updateTextStyle({ fontSize: event.target.value ? Number(event.target.value) : undefined })} className="mt-1 h-9 w-full rounded border px-2" /></label>
                    <label className="text-xs">字重<select aria-label="单独文字字重" value={activeTextStyle.fontWeight ?? "normal"} onChange={(event) => updateTextStyle({ fontWeight: event.target.value as PageTextStyle["fontWeight"] })} className="mt-1 h-9 w-full rounded border px-2"><option value="normal">常规</option><option value="medium">中等</option><option value="semibold">半粗</option><option value="bold">粗体</option></select></label>
                    <label className="text-xs">字体<select aria-label="单独文字字体" value={activeTextStyle.fontFamily ?? "sans"} onChange={(event) => updateTextStyle({ fontFamily: event.target.value as PageTextStyle["fontFamily"] })} className="mt-1 h-9 w-full rounded border px-2"><option value="sans">无衬线 Sans</option><option value="serif">衬线 Serif</option><option value="mono">等宽 Mono</option></select></label>
                    <label className="text-xs">对齐<select aria-label="单独文字对齐" value={activeTextStyle.textAlign ?? "left"} onChange={(event) => updateTextStyle({ textAlign: event.target.value as PageTextStyle["textAlign"] })} className="mt-1 h-9 w-full rounded border px-2"><option value="left">左对齐</option><option value="center">居中</option><option value="right">右对齐</option></select></label>
                    <label className="text-xs">行高<input aria-label="单独文字行高" type="number" min="1" max="2" step="0.1" value={activeTextStyle.lineHeight ?? ""} onChange={(event) => updateTextStyle({ lineHeight: event.target.value ? Number(event.target.value) : undefined })} className="mt-1 h-9 w-full rounded border px-2" /></label>
                    <label className="text-xs">字距<input aria-label="单独文字字距" type="number" min="-2" max="8" step="0.1" value={activeTextStyle.letterSpacing ?? ""} onChange={(event) => updateTextStyle({ letterSpacing: event.target.value ? Number(event.target.value) : undefined })} className="mt-1 h-9 w-full rounded border px-2" /></label>
                  </div>
                </div>
              ) : null}
              <div className="mt-6 border-t pt-5">
                {!isManagedProductsPage && !isCategoryPage ? (
                <label className="mb-5 block text-xs font-semibold text-neutral-600">
                  旧版内容插槽
                  <select
                    aria-label="旧版内容插槽"
                    value={selected.placement ?? "AFTER_LEGACY"}
                    onChange={(event) => {
                      const nodes = [...document.nodes];
                      nodes[selectedIndex] = {
                        ...selected,
                        placement: event.target.value as PageNodePlacement,
                      };
                      commit({ ...document, nodes });
                    }}
                    className="mt-1 h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm"
                  >
                    <option value="BEFORE_LEGACY">旧版内容之前</option>
                    <option value="AFTER_LEGACY">旧版内容之后</option>
                    <option value="REPLACE_LEGACY">替换旧版内容</option>
                    <option value="PRODUCT_AFTER_HERO">产品首屏之后</option>
                    <option value="PRODUCT_AFTER_ADVANTAGES">产品优势之后</option>
                    <option value="PRODUCT_AFTER_APPLICATIONS">应用场景之后</option>
                    <option value="PRODUCT_AFTER_GALLERY">产品图集之后</option>
                    <option value="PRODUCT_AFTER_MODELS">型号参数之后</option>
                    <option value="PRODUCT_AFTER_FEATURES">技术特性之后</option>
                    <option value="PRODUCT_AFTER_SELECTION">选型指南之后</option>
                    <option value="PRODUCT_AFTER_FAQ">常见问题之后</option>
                    <option value="PRODUCT_BEFORE_INQUIRY">询盘行动之前</option>
                  </select>
                </label>
                ) : null}
                <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-neutral-500">
                  内容
                </h3>
                {isCategoryPage ? (
                  <CategoryModuleEditor
                    node={selected}
                    onChange={(content) => {
                      const nodes = [...document.nodes];
                      nodes[selectedIndex] = { ...selected, content } as PageNode;
                      commit({ ...document, nodes });
                    }}
                  />
                ) : selected.type === "PRODUCT_EXPLORER" && productExplorerContentSchema.safeParse(selected.content).success ? (
                  <ProductExplorerEditor
                    content={productExplorerContentSchema.parse(selected.content)}
                    categoryOptions={categoryOptions}
                    productOptions={productOptions}
                    onChange={(content) => {
                      const nodes = [...document.nodes];
                      nodes[selectedIndex] = { ...selected, content } as PageNode;
                      commit({ ...document, nodes });
                    }}
                  />
                ) : selected.type === "PRODUCT_SEARCH" && productSearchContentSchema.safeParse(selected.content).success ? (
                  <ProductSearchEditor
                    content={productSearchContentSchema.parse(selected.content)}
                    productOptions={productOptions}
                    onChange={(content) => {
                      const nodes = [...document.nodes];
                      nodes[selectedIndex] = { ...selected, content } as PageNode;
                      commit({ ...document, nodes });
                    }}
                  />
                ) : selected.type === "PRODUCT_SELECTION_CENTER" && productSelectionContentSchema.safeParse(selected.content).success ? (
                  <ProductSelectionEditor
                    content={productSelectionContentSchema.parse(selected.content)}
                    productOptions={productOptions}
                    onChange={(content) => {
                      const nodes = [...document.nodes];
                      nodes[selectedIndex] = { ...selected, content } as PageNode;
                      commit({ ...document, nodes });
                    }}
                  />
                ) : selected.type === "FEATURED_MACHINES" && featuredMachinesContentSchema.safeParse(selected.content).success ? (
                  <FeaturedMachinesEditor
                    content={featuredMachinesContentSchema.parse(selected.content)}
                    productOptions={productOptions}
                    onChange={(content) => {
                      const nodes = [...document.nodes];
                      nodes[selectedIndex] = { ...selected, content } as PageNode;
                      commit({ ...document, nodes });
                    }}
                  />
                ) : selected.type === "PRODUCT_APPLICATIONS" && productApplicationsContentSchema.safeParse(selected.content).success ? (
                  <ProductApplicationsEditor
                    content={productApplicationsContentSchema.parse(selected.content)}
                    onChange={(content) => {
                      const nodes = [...document.nodes];
                      nodes[selectedIndex] = { ...selected, content } as PageNode;
                      commit({ ...document, nodes });
                    }}
                  />
                ) : selected.type === "PRODUCT_PRODUCTION_SOLUTIONS" && productionSolutionsContentSchema.safeParse(selected.content).success ? (
                  <ProductionSolutionsEditor
                    content={productionSolutionsContentSchema.parse(selected.content)}
                    onChange={(content) => {
                      const nodes = [...document.nodes];
                      nodes[selectedIndex] = { ...selected, content } as PageNode;
                      commit({ ...document, nodes });
                    }}
                  />
                ) : selected.type === "PRODUCT_ENGINEERING_SUPPORT" && engineeringSupportContentSchema.safeParse(selected.content).success ? (
                  <EngineeringSupportEditor
                    content={engineeringSupportContentSchema.parse(selected.content)}
                    onChange={(content) => {
                      const nodes = [...document.nodes];
                      nodes[selectedIndex] = { ...selected, content } as PageNode;
                      commit({ ...document, nodes });
                    }}
                  />
                ) : selected.type === "PRODUCT_INQUIRY" && productInquiryContentSchema.safeParse(selected.content).success ? (
                  <ProductInquiryEditor
                    content={productInquiryContentSchema.parse(selected.content)}
                    onChange={(content) => {
                      const nodes = [...document.nodes];
                      nodes[selectedIndex] = { ...selected, content } as PageNode;
                      commit({ ...document, nodes });
                    }}
                  />
                ) : selected.type === "PRODUCT_DETAIL_PAGE" && productInput ? (
                  <ProductDetailPageEditor
                    content={productInput}
                    onChange={(content) => {
                      const nodes = [...document.nodes];
                      nodes[selectedIndex] = { ...selected, content } as PageNode;
                      if (content.slug === QC11K_SLUG && content.qc11kUi) qc11kInputs.set(nodes[selectedIndex], content);
                      commit({ ...document, nodes });
                    }}
                  />
                ) : selected.type === "PRODUCT_DETAIL_PAGE" && selectedProductDetail && !selectedProductDetail.success ? (
                  <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
                    <h3 className="font-semibold">该产品详情页的旧数据与当前编辑结构不匹配</h3>
                    <p className="mt-2 leading-6">为避免覆盖现有内容，系统已停止进入通用字段编辑器。请先完成该页数据兼容修复。</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
                      {selectedProductDetail.error.issues.slice(0, 6).map((issue) => (
                        <li key={`${issue.path.join(".")}-${issue.message}`}>
                          {issue.path.join(".") || "content"}：{issue.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <FieldEditor
                    definition={selectedDefinition}
                    node={selected}
                    onChange={(content) => {
                      const nodes = [...document.nodes];
                      nodes[selectedIndex] = { ...selected, content } as PageNode;
                      commit({ ...document, nodes });
                    }}
                  />
                )}
              </div>
              <div className="mt-6 border-t pt-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    样式
                  </h3>
                  <span className="text-xs text-neutral-400">{device}</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <label className="text-xs">
                    上下内边距
                    <input
                      type="number"
                      value={activeStyle.paddingY ?? ""}
                      onChange={(event) =>
                        updateStyle({
                          paddingY: event.target.value
                            ? Number(event.target.value)
                            : undefined,
                        })
                      }
                      className="mt-1 h-9 w-full rounded border px-2"
                    />
                  </label>
                  <label className="text-xs">
                    列数
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={activeStyle.columns ?? ""}
                      onChange={(event) =>
                        updateStyle({
                          columns: event.target.value
                            ? Number(event.target.value)
                            : undefined,
                        })
                      }
                      className="mt-1 h-9 w-full rounded border px-2"
                    />
                  </label>
                  <label className="text-xs">左右内边距<input aria-label="左右内边距" type="number" value={activeStyle.paddingX ?? ""} onChange={(event) => updateStyle({ paddingX: event.target.value ? Number(event.target.value) : undefined })} className="mt-1 h-9 w-full rounded border px-2" /></label>
                  <label className="text-xs">最大宽度<input aria-label="最大宽度" type="number" min="320" max="1920" value={activeStyle.maxWidth ?? ""} onChange={(event) => updateStyle({ maxWidth: event.target.value ? Number(event.target.value) : undefined })} className="mt-1 h-9 w-full rounded border px-2" /></label>
                  <label className="text-xs">区块宽度<select aria-label="区块宽度" value={activeStyle.width ?? "auto"} onChange={(event) => updateStyle({ width: event.target.value as PageStyle["width"] })} className="mt-1 h-9 w-full rounded border px-2"><option value="auto">自动</option><option value="full">全幅</option><option value="content">内容宽度</option></select></label>
                  <label className="text-xs">元素间距<input aria-label="元素间距" type="number" min="0" max="128" value={activeStyle.gap ?? ""} onChange={(event) => updateStyle({ gap: event.target.value ? Number(event.target.value) : undefined })} className="mt-1 h-9 w-full rounded border px-2" /></label>
                  <label className="text-xs">上外边距<input aria-label="上外边距" type="number" value={activeStyle.marginTop ?? ""} onChange={(event) => updateStyle({ marginTop: event.target.value ? Number(event.target.value) : undefined })} className="mt-1 h-9 w-full rounded border px-2" /></label>
                  <label className="text-xs">下外边距<input aria-label="下外边距" type="number" value={activeStyle.marginBottom ?? ""} onChange={(event) => updateStyle({ marginBottom: event.target.value ? Number(event.target.value) : undefined })} className="mt-1 h-9 w-full rounded border px-2" /></label>
                  <label className="col-span-2 text-xs">
                    背景颜色
                    <input
                      type="text"
                      value={activeStyle.backgroundColor ?? ""}
                      placeholder="#0B0D10"
                      onChange={(event) =>
                        updateStyle({
                          backgroundColor: event.target.value || undefined,
                        })
                      }
                      className="mt-1 h-9 w-full rounded border px-2"
                    />
                  </label>
                  <label className="col-span-2 text-xs">背景图片<input aria-label="背景图片" type="text" value={activeStyle.backgroundImage ?? ""} placeholder="/api/media/..." onChange={(event) => updateStyle({ backgroundImage: event.target.value || undefined })} className="mt-1 h-9 w-full rounded border px-2" /><span className="mt-2 block"><MediaAssetPicker label="从媒体库选择背景图片" kind="image" onSelect={(media) => updateStyle({ backgroundImage: media.url })} /></span></label>
                  <label className="text-xs">图片适配<select aria-label="图片适配" value={activeStyle.objectFit ?? "cover"} onChange={(event) => updateStyle({ objectFit: event.target.value as PageStyle["objectFit"] })} className="mt-1 h-9 w-full rounded border px-2"><option value="cover">裁切铺满</option><option value="contain">完整显示</option></select></label>
                  <label className="text-xs">图片位置<select aria-label="图片位置" value={activeStyle.objectPosition ?? "center"} onChange={(event) => updateStyle({ objectPosition: event.target.value as PageStyle["objectPosition"] })} className="mt-1 h-9 w-full rounded border px-2"><option value="center">居中</option><option value="top">顶部</option><option value="bottom">底部</option><option value="left">左侧</option><option value="right">右侧</option></select></label>
                  <label className="text-xs">
                    字号
                    <input
                      type="number"
                      value={activeStyle.fontSize ?? ""}
                      onChange={(event) =>
                        updateStyle({
                          fontSize: event.target.value
                            ? Number(event.target.value)
                            : undefined,
                        })
                      }
                      className="mt-1 h-9 w-full rounded border px-2"
                    />
                  </label>
                  <label className="col-span-2 text-xs">
                    文字颜色
                    <div className="mt-1 flex gap-2">
                      <input type="color" aria-label="选择文字颜色" value={activeStyle.textColor ?? "#1D1D1F"} onChange={(event) => updateStyle({ textColor: event.target.value })} className="h-9 w-12 cursor-pointer rounded border" />
                      <input type="text" value={activeStyle.textColor ?? ""} placeholder="#1D1D1F" onChange={(event) => updateStyle({ textColor: event.target.value || undefined })} className="h-9 min-w-0 flex-1 rounded border px-2" />
                    </div>
                  </label>
                  <label className="col-span-2 text-xs">
                    字体
                    <select value={activeStyle.fontFamily ?? "sans"} onChange={(event) => updateStyle({ fontFamily: event.target.value as PageStyle["fontFamily"] })} className="mt-1 h-9 w-full rounded border px-2">
                      <option value="sans">无衬线 Sans</option><option value="serif">衬线 Serif</option><option value="mono">等宽 Mono</option>
                    </select>
                  </label>
                  <label className="text-xs">
                    字重
                    <select value={activeStyle.fontWeight ?? "normal"} onChange={(event) => updateStyle({ fontWeight: event.target.value as PageStyle["fontWeight"] })} className="mt-1 h-9 w-full rounded border px-2">
                      <option value="normal">常规</option><option value="medium">中等</option><option value="semibold">半粗</option><option value="bold">粗体</option>
                    </select>
                  </label>
                  <label className="text-xs">
                    文字对齐
                    <select value={activeStyle.textAlign ?? "left"} onChange={(event) => updateStyle({ textAlign: event.target.value as PageStyle["textAlign"] })} className="mt-1 h-9 w-full rounded border px-2">
                      <option value="left">左对齐</option><option value="center">居中</option><option value="right">右对齐</option>
                    </select>
                  </label>
                  <label className="text-xs">
                    行高
                    <input type="number" min="1" max="2" step="0.1" value={activeStyle.lineHeight ?? ""} onChange={(event) => updateStyle({ lineHeight: event.target.value ? Number(event.target.value) : undefined })} className="mt-1 h-9 w-full rounded border px-2" />
                  </label>
                  <label className="text-xs">
                    字间距
                    <input type="number" min="-2" max="8" step="0.1" value={activeStyle.letterSpacing ?? ""} onChange={(event) => updateStyle({ letterSpacing: event.target.value ? Number(event.target.value) : undefined })} className="mt-1 h-9 w-full rounded border px-2" />
                  </label>
                  <label className="flex items-end gap-2 pb-2 text-xs">
                    <input
                      type="checkbox"
                      checked={activeStyle.visible !== false}
                      onChange={(event) =>
                        updateStyle({ visible: event.target.checked })
                      }
                    />
                    当前设备显示
                  </label>
                </div>
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-sm text-neutral-500">
              从组件库添加并选择一个组件。
            </div>
          )}
        </aside>
      </div>
      {historyOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="版本历史"
          className="fixed inset-0 z-50 flex justify-end bg-black/40"
        >
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">版本历史</h2>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="rounded-lg border px-3 py-1.5 text-sm"
              >
                关闭
              </button>
            </div>
            <div className="mt-6 space-y-3">
              {versions.map((item) => (
                <article key={item.version} className="rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">
                        v{item.version} · {formatAdminEnum(item.action)}
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        {item.createdBy.name} ·{" "}
                        {new Date(item.createdAt).toLocaleString("zh-CN")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void rollback(item.version)}
                      className="rounded-lg border px-3 py-2 text-xs font-semibold"
                    >
                      恢复为草稿
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
