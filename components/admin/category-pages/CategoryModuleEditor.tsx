"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { MediaAssetPicker } from "@/components/admin/pages/MediaAssetPicker";
import { LaserProductRangeEditor } from "@/components/admin/category-pages/LaserProductRangeEditor";
import { LaserPowerCalculatorEditor } from "@/components/admin/category-pages/LaserPowerCalculatorEditor";
import { categoryOverviewContentSchema, categoryProductSeriesContentSchema, categoryShearingSelectorContentSchema } from "@/lib/category-page/schemas";
import { upgradeShearingOverviewContent } from "@/lib/category-page/shearing-overview";
import { upgradeLaserOverviewContent } from "@/lib/category-page/laser-overview";
import { upgradeShearingComparisonContent } from "@/lib/category-page/shearing-comparison";
import { upgradeLaserComparisonContent } from "@/lib/category-page/laser-comparison";
import { upgradeShearingProductRangeContent } from "@/lib/category-page/shearing-product-range";
import { isLaserProductRangeContent, upgradeLaserProductRangeContent } from "@/lib/category-page/laser-product-range";
import { upgradeLaserPowerSelectorContent } from "@/lib/category-page/laser-power-calculator";
import { upgradeCategoryFaqContent } from "@/lib/category-page/shearing-faq";
import { upgradeLaserFaqContent } from "@/lib/category-page/laser-faq-document";
import type { PageNode } from "@/lib/page-builder/schema";

const labels: Record<string, string> = {
  enabled: "显示模块", anchorId: "页内锚点", navigationLabel: "导航名称", showInNavigation: "显示在吸顶导航",
  categoryLabel: "类目标签", title: "模块标题", highlight: "强调文字", description: "说明文字", image: "图片", imageAlt: "图片替代文字",
  secondaryDescription: "补充说明", tags: "类型标签", emphasis: "强调文案",
  backgroundImage: "背景图片", videoUrl: "视频链接", primaryLabel: "主按钮文字", primaryHref: "主按钮链接", secondaryLabel: "次按钮文字", secondaryHref: "次按钮链接",
  eyebrow: "顶部小标题", definition: "设备定义", workingPrinciple: "工作原理", advantages: "优势", applications: "应用", facts: "技术数据",
  paragraphs: "正文段落", applicationCards: "应用卡片", principleImage: "工作原理图片", principleImageAlt: "工作原理图片替代文字",
  diagramPosition: "图示位置", diagramAspectRatio: "图示宽高比", diagramAnnotations: "图示文字标注", text: "标注文字",
  xPercent: "横向位置（%）", yPercent: "纵向位置（%）", kind: "标注类型", align: "文字对齐", size: "标注字号",
  imageCaption: "图片说明", sourceMode: "数据来源", manualItems: "手动项目", quoteLabel: "询盘按钮文字", detailsLabel: "详情按钮文字",
  items: "内容项目", exploreLabel: "查看按钮文字", namingTitle: "型号说明标题", namingDescription: "型号说明", factors: "选型因素", tips: "技术提示",
  products: "对比产品", disclaimer: "技术说明", secondaryDisclaimer: "补充技术说明", ctaTitle: "咨询标题", ctaDescription: "咨询说明", ctaLabel: "咨询按钮文字", ctaHref: "咨询按钮链接", layout: "展示布局", introParagraphs: "介绍段落", options: "选项",
  formTitle: "表单标题", formDescription: "表单说明", materialLabel: "材料字段名称", materialPlaceholder: "材料占位文字",
  thicknessLabel: "切割厚度字段名称", thicknessPlaceholder: "厚度占位文字", lengthLabel: "切割长度字段名称", lengthPlaceholder: "长度占位文字",
  resetLabel: "重置按钮文字", steps: "操作步骤", number: "步骤编号",
  modalTitle: "结果弹窗标题", bestMatchLabel: "最佳匹配标签", alternativeLabel: "备选方案标签", modelLabel: "型号标签",
  maxThicknessLabel: "最大厚度标签", maxWidthLabel: "最大宽度标签", sameCapacityLabel: "相同能力标签",
  viewMachineLabel: "查看机器按钮文字", noMatchTitle: "无匹配标题", noMatchDescription: "无匹配说明", noMatchCtaLabel: "无匹配按钮文字", noMatchCtaHref: "无匹配按钮链接", quoteHref: "询盘链接",
  comparison: "对比表", comparisonTables: "独立对比表", documentLinks: "文档链接", stats: "数据指标", tabs: "内容标签", showFilters: "显示筛选", pageSize: "每页数量",
  expandLabel: "全部展开文字", collapseLabel: "全部收起文字", askLabel: "咨询按钮文字", askHref: "咨询按钮链接", services: "服务项目",
  searchPlaceholder: "搜索框占位文字", defaultOpenItem: "默认展开问题 ID", noResultsLabel: "无搜索结果文字",
  resultSingularLabel: "单数结果名称", resultPluralLabel: "复数结果名称", categories: "FAQ 分类", order: "排序",
  keywords: "搜索关键词（每行一个）", internalNote: "后台备注（仅管理员可见）", relatedLabel: "相关链接文字", relatedHref: "相关链接地址",
  cta: "底部询盘区", heading: "询盘区标题",
  moduleNumber: "模块编号", titleLineOne: "标题第一行", titleLineTwo: "标题第二行",
  backgroundColor: "背景颜色", titleColor: "标题颜色", accentColor: "强调颜色",
  submitLabel: "提交按钮文字", successMessage: "成功提示", fallbackHref: "备用链接", stickyOffset: "吸顶距离",
  id: "内部标识", name: "名称", model: "型号", label: "标签", subtitle: "副标题", href: "链接", productId: "关联产品 ID", highlights: "亮点",
  icon: "图标", points: "要点", value: "数值", headers: "表头", rows: "表格行", question: "问题", answer: "回答", visible: "显示",
  type: "资源类型", country: "国家", equipment: "设备", date: "日期", quote: "客户评价",
  calculator: "折弯力计算器配置", inputTitle: "输入面板标题", inputDescription: "输入面板说明", resultsTitle: "结果面板标题", liveLabel: "实时标签",
  tensileStrengthLabel: "抗拉强度字段名称", dieModeLabel: "模具开口模式名称", dieOpeningLabel: "V 模开口字段名称", bendingMethodLabel: "折弯方式字段名称",
  unitSystemLabel: "单位制字段名称", safetyMarginLabel: "安全余量字段名称", requiredForceLabel: "所需折弯力名称", forcePerLengthLabel: "单位长度折弯力名称",
  dieRatioLabel: "V 模厚度比名称", radiusLabel: "内半径估算名称", flangeLabel: "最小折边估算名称", capacityLabel: "建议最小吨位名称",
  calculateLabel: "计算按钮文字", staleResultLabel: "输入修改后的提示文字", resultDisclaimer: "计算结果免责声明",
  copyResultsLabel: "复制结果按钮文字", copyLinkLabel: "复制链接按钮文字", printLabel: "打印按钮文字", copiedLabel: "复制成功文字",
  materialSourceNote: "材料强度来源说明", methodDisclaimer: "折弯方式说明", selectionDisclaimer: "选型免责声明", recommendationTitle: "推荐区标题",
  recommendationDescription: "推荐区说明", recommendationButtonLabel: "推荐按钮文字", recommendationHref: "推荐按钮链接",
  safetyMarginDefault: "默认安全余量（%）", safetyMarginMin: "最小安全余量（%）", safetyMarginMax: "最大安全余量（%）",
};

const mediaKeys = new Set(["image", "backgroundImage", "principleImage"]);

function itemTemplate(path: string): unknown {
  if (path === "CATEGORY_CORE_COMPONENT_SHOWCASE.points") return { id: `point-${Date.now()}`, title: "New point", description: "" };
  if (path === "CATEGORY_FAQ.categories") return { id: `category-${Date.now()}`, order: 1, title: "New FAQ Category", enabled: true, items: [] };
  if (path.startsWith("CATEGORY_FAQ.categories.") && path.endsWith(".items")) return { id: `faq-${Date.now()}`, order: 1, question: "New question", answer: "Add the complete answer.", keywords: [], enabled: true, internalNote: "", relatedLabel: "", relatedHref: "" };
  if (path.includes("CATEGORY_GLOBAL_STORIES") && path.endsWith("manualItems")) return { id: `story-${Date.now()}`, title: "New story", description: "", country: "", equipment: "", date: "", image: "", imageAlt: "New story", videoUrl: "", quote: "", href: "" };
  if (path.endsWith("manualItems")) return { id: `item-${Date.now()}`, productId: "", enabled: true, order: 1, model: "", label: "", name: "New item", subtitle: "", description: "", image: "", imageAlt: "New item", imageTitle: "", videoUrl: "", highlights: [], href: "", quoteLabel: "Request a Quote", detailsLabel: "View Machine", updatedAt: new Date().toISOString() };
  if (path.endsWith("items")) return { id: `item-${Date.now()}`, title: "New item", description: "" };
  if (path.endsWith("stats")) return { id: `stat-${Date.now()}`, value: "", label: "" };
  if (path.endsWith("facts")) return { id: `fact-${Date.now()}`, label: "", value: "" };
  if (path.endsWith("documentLinks")) return { id: `link-${Date.now()}`, label: "New link", href: "" };
  if (path.endsWith("rows")) return [];
  return "";
}

function normalizeArrayOrder(value: unknown[]): unknown[] {
  return value.map((entry, index) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry) || !("order" in entry)) return entry;
    return { ...(entry as Record<string, unknown>), order: index + 1 };
  });
}

function Field({ fieldKey, value, path, onChange }: { fieldKey: string; value: unknown; path: string; onChange(value: unknown): void }) {
  const label = path === "CATEGORY_CORE_COMPONENT_SHOWCASE.points"
    ? "核心特性"
    : path.startsWith("CATEGORY_FAQ") && fieldKey === "items"
      ? "FAQ 问题"
      : labels[fieldKey] ?? fieldKey;
  if (typeof value === "boolean") return <label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" aria-label={label} checked={value} onChange={(event) => onChange(event.target.checked)} />{label}</label>;
  if (typeof value === "number") return <label className="block text-xs font-semibold">{label}<input type="number" aria-label={label} value={value} onChange={(event) => onChange(event.target.valueAsNumber)} className="mt-1 h-9 w-full rounded border px-2 font-normal" /></label>;
  if (typeof value === "string") {
    if (fieldKey === "sourceMode") return <label className="block text-xs font-semibold">{label}<select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 h-9 w-full rounded border bg-white px-2 font-normal"><option value="AUTO">自动读取真实数据</option><option value="MANUAL">手动配置</option></select></label>;
    if (fieldKey === "type") return <label className="block text-xs font-semibold">{label}<select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 h-9 w-full rounded border bg-white px-2 font-normal"><option value="ARTICLE">文章</option><option value="GUIDE">指南</option><option value="MANUAL">说明书</option><option value="VIDEO">视频</option></select></label>;
    if (fieldKey === "layout") {
      const hero = path === "CATEGORY_HERO.layout";
      const productRange = path === "CATEGORY_PRODUCT_SERIES.layout";
      const comparison = path === "CATEGORY_COMPARISON.layout";
      const selector = path === "CATEGORY_SHEARING_SELECTOR.layout";
      return <label className="block text-xs font-semibold">{label}<select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 h-9 w-full rounded border bg-white px-2 font-normal">{hero ? <><option value="DEFAULT">标准首屏</option><option value="MACHINE_SHOWCASE">设备展示首屏</option></> : productRange ? <><option value="GRID">网格卡片</option><option value="SHOWCASE">横向展示</option><option value="STACKED_GLASS">透明玻璃纵向展示</option><option value="LASER_EDITORIAL">激光产品横向展示</option></> : comparison ? <><option value="DEFAULT">标准对比表</option><option value="SHEARING_MATRIX">剪板机系列矩阵</option></> : selector ? <><option value="MACHINE_SELECTOR">智能选型器</option><option value="PRESS_BRAKE_TONNAGE_CALCULATOR">折弯力计算器</option><option value="LASER_POWER_CALCULATOR">激光功率计算器</option></> : <><option value="DEFAULT">标准概览</option><option value="SHEARING_DIAGRAM">剪切原理图</option></>}</select></label>;
    }
    if (fieldKey === "kind") return <label className="block text-xs font-semibold">{label}<select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 h-9 w-full rounded border bg-white px-2 font-normal"><option value="CALLOUT">部件标注</option><option value="CAPTION">底部名称</option></select></label>;
    if (fieldKey === "diagramPosition") return <label className="block text-xs font-semibold">{label}<select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 h-9 w-full rounded border bg-white px-2 font-normal"><option value="TOP">顶部对齐</option><option value="CENTER">垂直居中</option></select></label>;
    if (fieldKey === "size") return <label className="block text-xs font-semibold">{label}<select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 h-9 w-full rounded border bg-white px-2 font-normal"><option value="DEFAULT">标准</option><option value="COMPACT">紧凑</option></select></label>;
    if (fieldKey === "align") return <label className="block text-xs font-semibold">{label}<select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 h-9 w-full rounded border bg-white px-2 font-normal"><option value="LEFT">左对齐</option><option value="CENTER">居中</option><option value="RIGHT">右对齐</option></select></label>;
    const multiline = ["description", "definition", "workingPrinciple", "answer", "quote", "namingDescription", "successMessage", "formDescription", "noMatchDescription", "internalNote"].includes(fieldKey);
    return <label className="block text-xs font-semibold">{label}{multiline ? <textarea aria-label={label} value={value} rows={4} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded border px-2 py-1.5 font-normal" /> : <input aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 h-9 w-full rounded border px-2 font-normal" />}{mediaKeys.has(fieldKey) ? <span className="mt-2 block"><MediaAssetPicker label={`从媒体库选择${label}`} kind="image" onSelect={(media) => onChange(media.url)} /></span> : null}</label>;
  }
  if (Array.isArray(value)) {
    if (value.every((entry) => typeof entry === "string")) return <label className="block text-xs font-semibold">{label}<textarea aria-label={label} value={value.join("\n")} rows={Math.max(3, value.length)} onChange={(event) => onChange(event.target.value.split("\n").filter(Boolean))} className="mt-1 w-full rounded border px-2 py-1.5 font-normal" /></label>;
    const usesDedicatedTemplate = path.startsWith("CATEGORY_FAQ")
      || path === "CATEGORY_CORE_COMPONENT_SHOWCASE.points"
      || path.startsWith("CATEGORY_SHEARING_SELECTOR.calculator.");
    return <fieldset className="space-y-3 rounded-lg border border-neutral-200 p-3"><legend className="px-1 text-xs font-semibold">{label}</legend>{value.map((item, index) => <div key={index} className="rounded border bg-neutral-50 p-3"><div className="mb-3 flex items-center justify-between"><strong className="text-xs">第 {index + 1} 项</strong><div className="flex gap-1"><button type="button" aria-label={`上移第 ${index + 1} 项`} disabled={index === 0} onClick={() => { const next = [...value]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; onChange(normalizeArrayOrder(next)); }} className="rounded border bg-white p-1 disabled:opacity-30"><ArrowUp size={13} /></button><button type="button" aria-label={`下移第 ${index + 1} 项`} disabled={index === value.length - 1} onClick={() => { const next = [...value]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; onChange(normalizeArrayOrder(next)); }} className="rounded border bg-white p-1 disabled:opacity-30"><ArrowDown size={13} /></button><button type="button" aria-label={`删除第 ${index + 1} 项`} onClick={() => onChange(normalizeArrayOrder(value.filter((_, itemIndex) => itemIndex !== index)))} className="rounded border border-red-200 bg-white p-1 text-red-700"><Trash2 size={13} /></button></div></div><Field fieldKey={String(index + 1)} value={item} path={`${path}.${index}`} onChange={(nextItem) => onChange(value.map((entry, itemIndex) => itemIndex === index ? nextItem : entry))} /></div>)}<button type="button" onClick={() => onChange(normalizeArrayOrder([...value, structuredClone(usesDedicatedTemplate ? itemTemplate(path) : value.at(-1) ?? itemTemplate(path))]))} className="inline-flex w-full items-center justify-center gap-2 rounded border border-dashed px-3 py-2 text-xs font-semibold"><Plus size={14} />添加{label}</button></fieldset>;
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    const visibleEntries = path === "CATEGORY_SHEARING_SELECTOR.calculator"
      ? entries.filter(([key]) => [
          "tensileStrengthLabel",
          "dieOpeningLabel",
          "requiredForceLabel",
          "calculateLabel",
          "staleResultLabel",
          "resultDisclaimer",
        ].includes(key))
      : entries;
    return <fieldset className="space-y-3 rounded-lg border border-neutral-200 p-3"><legend className="px-1 text-xs font-semibold">{label}</legend>{visibleEntries.map(([key, child]) => <Field key={key} fieldKey={key} value={child} path={`${path}.${key}`} onChange={(nextChild) => onChange({ ...(value as Record<string, unknown>), [key]: nextChild })} />)}</fieldset>;
  }
  return null;
}

export function CategoryModuleEditor({ node, onChange }: { node: PageNode; onChange(content: Record<string, unknown>): void }) {
  const upgraded = node.type === "CATEGORY_OVERVIEW"
    ? upgradeLaserOverviewContent(upgradeShearingOverviewContent(node.content))
    : node.type === "CATEGORY_PRODUCT_SERIES"
      ? upgradeLaserProductRangeContent(upgradeShearingProductRangeContent(node.content))
      : node.type === "CATEGORY_COMPARISON"
        ? upgradeLaserComparisonContent(upgradeShearingComparisonContent(node.content))
      : node.type === "CATEGORY_SHEARING_SELECTOR"
        ? upgradeLaserPowerSelectorContent(node.content)
      : node.type === "CATEGORY_FAQ"
        ? upgradeLaserFaqContent(upgradeCategoryFaqContent(node.content))
      : node.content;
  const parsedOverview = node.type === "CATEGORY_OVERVIEW" ? categoryOverviewContentSchema.safeParse(upgraded) : null;
  const parsedProductRange = node.type === "CATEGORY_PRODUCT_SERIES" ? categoryProductSeriesContentSchema.safeParse(upgraded) : null;
  const parsedSelector = node.type === "CATEGORY_SHEARING_SELECTOR" ? categoryShearingSelectorContentSchema.safeParse(upgraded) : null;
  if (parsedProductRange?.success && isLaserProductRangeContent(parsedProductRange.data)) {
    return <LaserProductRangeEditor content={parsedProductRange.data} onChange={onChange} />;
  }
  if (parsedSelector?.success && parsedSelector.data.layout === "LASER_POWER_CALCULATOR" && parsedSelector.data.laserCalculator) {
    return <LaserPowerCalculatorEditor content={parsedSelector.data} onChange={onChange} />;
  }
  const content = (parsedOverview?.success ? parsedOverview.data : upgraded) as Record<string, unknown>;
  return <div className="space-y-4" data-category-module-editor>{Object.entries(content).map(([key, value]) => <Field key={key} fieldKey={key} value={value} path={`${node.type}.${key}`} onChange={(nextValue) => onChange({ ...content, [key]: nextValue })} />)}</div>;
}
