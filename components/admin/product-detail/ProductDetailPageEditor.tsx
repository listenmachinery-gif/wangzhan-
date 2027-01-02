"use client";

import { WC67K_SLUG, WC67Y_SLUG } from "@/lib/product-detail/worktable-brake-specs";
import { WE67K_SLUG } from "@/lib/product-detail/we67k";
import { WS_SLUG } from "@/lib/product-detail/ws-specs";
import { QWS_SLUG } from "@/lib/product-detail/qws-specs";
import { DWS_SLUG } from "@/lib/product-detail/dws-specs";
import { HWS_SLUG } from "@/lib/product-detail/hws-specs";
import { QC11K_SLUG } from "@/lib/product-detail/qc11k";
import { qc11kUiFields, type Qc11kUi } from "@/lib/product-detail/qc11k-ui";
import { isFoldingMachine } from "@/lib/product-detail/folding";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { MediaAssetPicker } from "@/components/admin/pages/MediaAssetPicker";
import { isHydraulicPressBrake } from "@/lib/product-detail/hydraulic-press-brake-copy";
import { pressBrakeIconFor, pressBrakeIconKeys, pressBrakeIconLabels, pressBrakeIcons, type PressBrakeIconKey } from "@/lib/product-detail/press-brake-icons";
import { ZYS_SECTIONS, ZYS_SLUG, type ZysContent } from "@/lib/product-detail/zys-schema";
import { ZYST_SLUG, zystContentSchema, type ZystContent } from "@/lib/product-detail/zyst-schema";
import { TR_DEFAULT, TR_SLUG, trContentSchema, type TrContent, type TrModel } from "@/lib/product-detail/tr";
import { W11B_DEFAULT, W11B_SLUG, w11bColumns, w11bSchema, type W11bContent } from "@/lib/product-detail/w11b";
import { AUTO_ROLL_DEFAULT, AUTO_ROLL_SLUG, autoRollColumns, autoRollSchema, type AutoRollContent } from "@/lib/product-detail/auto-roll";
import { W12_DEFAULT, W12_SLUG, w12Columns, w12Schema, type W12Content, type W12Support } from "@/lib/product-detail/w12";
import { PRESS_DEFAULT, PRESS_SLUG, pressSchema, type PressContent } from "@/lib/product-detail/press";
import { JH21_DEFAULT, JH21_SLUG, JH21_SPEC, jh21Name, type JH21Content } from "@/lib/product-detail/jh21";
import { JH25_DEFAULT, JH25_SLUG, JH25_SPEC, jh25Name, jh25Variant, type JH25Content } from "@/lib/product-detail/jh25";
import { ZYS_DEFAULT, ZYST_DEFAULT, ZYT_DEFAULT } from "@/lib/product-detail/zys-content";
import { ZYT_SLUG, zytContentSchema, type ZytContent, type ZytModel } from "@/lib/product-detail/zyt-schema";
import type { ProductDetailPageContent } from "@/lib/product-detail/schema";

type Sections = ProductDetailPageContent["sections"];
type SectionKey = keyof Sections;
type TabKey = "hero" | SectionKey | "seo";

const allTabs: Array<{ key: TabKey; label: string }> = [
  { key: "hero", label: "Banner" },
  { key: "overview", label: "概览" },
  { key: "core-advantages", label: "核心优势" },
  { key: "product-details", label: "产品细节" },
  { key: "material-versatility", label: "材料适用" },
  { key: "technical-specifications", label: "技术参数" },
  { key: "workshop-fit", label: "车间空间规划" },
  { key: "optional-configurations", label: "可选配置" },
  { key: "industry-applications", label: "行业应用" },
  { key: "faq", label: "产品 FAQ" },
  { key: "related-products", label: "了解更多" },
  { key: "request-a-quote", label: "询盘模块" },
  { key: "seo", label: "SEO" },
];

const shearingSlugsWithoutApplicationWorkpiece = new Set([
  QC11K_SLUG,
  "hydraulic-swing-beam-shear",
  "energy-saving-electric-shearing-machine",
  "compact-electric-shearing-machine",
  "small-electric-shearing-machine",
  "foot-shear",
]);

const inputClass = "mt-1 h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm outline-none focus:border-[#80C900] focus:ring-2 focus:ring-[#80C900]/20";
const areaClass = "mt-1 min-h-24 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#80C900] focus:ring-2 focus:ring-[#80C900]/20";

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}`;
}

function move<T>(items: T[], index: number, direction: -1 | 1) {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-xs font-semibold text-neutral-700">{label}{children}</label>;
}

function TextField({ label, value, onChange, multiline = false }: { label: string; value: string; onChange(value: string): void; multiline?: boolean }) {
  return <Field label={label}>{multiline
    ? <textarea aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className={areaClass} />
    : <input aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className={inputClass} />}</Field>;
}

function BufferedTextField({ label, value, onCommit, multiline = false }: { label: string; value: string; onCommit(value: string): void; multiline?: boolean }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = () => onCommit(draft);
  return <Field label={label}>{multiline
    ? <textarea aria-label={label} value={draft} onChange={(event) => setDraft(event.target.value)} onBlur={commit} className={areaClass} />
    : <input aria-label={label} value={draft} onChange={(event) => setDraft(event.target.value)} onBlur={commit} className={inputClass} />}</Field>;
}

function MediaField({ label, value, alt, recommendedSize, onChange }: { label: string; value: string; alt: string; recommendedSize?: string; onChange(value: string, alt?: string): void }) {
  return <div>
    <TextField label={label} value={value} onChange={(next) => onChange(next)} />
    {recommendedSize ? <p className="mt-1 text-xs text-neutral-500">建议尺寸：{recommendedSize}</p> : null}
    <div className="mt-2"><MediaAssetPicker kind="image" label={`从媒体库选择${label}`} onSelect={(media) => onChange(media.url, media.altText || alt)} /></div>
  </div>;
}

function BufferedMediaField({ label, value, alt, onChange }: { label: string; value: string; alt: string; onChange(value: string, alt?: string): void }) {
  return <div>
    <BufferedTextField label={label} value={value} onCommit={(next) => onChange(next)} />
    <div className="mt-2"><MediaAssetPicker kind="image" label={`从媒体库选择${label}`} onSelect={(media) => onChange(media.url, media.altText || alt)} /></div>
  </div>;
}

function ListActions({ index, count, onMove, onDelete, allowEmpty = false }: { index: number; count: number; onMove(direction: -1 | 1): void; onDelete(): void; allowEmpty?: boolean }) {
  return <div className="flex gap-1">
    <button type="button" aria-label="上移项目" disabled={index === 0} onClick={() => onMove(-1)} className="rounded border p-1.5 disabled:opacity-30"><ArrowUp className="size-4" /></button>
    <button type="button" aria-label="下移项目" disabled={index === count - 1} onClick={() => onMove(1)} className="rounded border p-1.5 disabled:opacity-30"><ArrowDown className="size-4" /></button>
    <button type="button" aria-label="删除项目" disabled={!allowEmpty && count <= 1} onClick={onDelete} className="rounded border p-1.5 text-red-600 disabled:opacity-30"><Trash2 className="size-4" /></button>
  </div>;
}

function AddButton({ label, onClick }: { label: string; onClick(): void }) {
  return <button type="button" aria-label={label} onClick={onClick} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#80C900] px-3 text-sm font-semibold text-[#4f7e00]"><Plus className="size-4" />{label}</button>;
}

function IconField({ value, onChange }: { value: PressBrakeIconKey; onChange(value: PressBrakeIconKey): void }) {
  return <Field label="线性图标">
    <select aria-label="线性图标" value={value} className={inputClass} onChange={(event) => {
      const selected = pressBrakeIconKeys.find((key) => key === event.target.value);
      if (selected) onChange(selected);
    }}>
      {pressBrakeIconKeys.map((key) => <option key={key} value={key}>{pressBrakeIconLabels[key]}</option>)}
    </select>
  </Field>;
}

function Panel({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return <section className="space-y-4" aria-label={title}>
    <div><h3 className="text-sm font-semibold text-neutral-950">{title}</h3><p className="mt-1 text-xs leading-5 text-neutral-500">{description}</p></div>
    {children}
  </section>;
}

function HeadingFields({ section, onChange }: { section: { eyebrow: string; title: string; description: string }; onChange(patch: Partial<typeof section>): void }) {
  return <div className="grid gap-3">
    <TextField label="顶部小标题" value={section.eyebrow} onChange={(eyebrow) => onChange({ eyebrow })} />
    <TextField label="模块主标题" value={section.title} onChange={(title) => onChange({ title })} />
    <TextField label="模块说明" value={section.description} onChange={(description) => onChange({ description })} multiline />
  </div>;
}

type EditorProps = { content: ProductDetailPageContent; onChange(content: ProductDetailPageContent): void };

export function ProductDetailPageEditor(props: EditorProps) {
  const { content, onChange } = props;
  if (content.slug === JH25_SLUG) return <VariantPressEditor
    content={content.jh25 ?? JH25_DEFAULT}
    label="JH25 气动双点冲床内容管理"
    specTitle="5 款型号 · H / S · 18 项"
    specifications={jh25EditorSpecifications}
    index={content.seo.robotsIndex}
    onIndex={robotsIndex => onChange({ ...content, seo: { ...content.seo, robotsIndex } })}
    onChange={jh25 => onChange({ ...content, jh25 })}
  />;
  if (content.slug === JH21_SLUG) return <VariantPressEditor
    content={content.jh21 ?? JH21_DEFAULT}
    label="JH21 气动冲床内容管理"
    specTitle="11 款型号 · H / S · 26 项"
    specifications={jh21EditorSpecifications}
    index={content.seo.robotsIndex}
    onIndex={robotsIndex => onChange({ ...content, seo: { ...content.seo, robotsIndex } })}
    onChange={jh21 => onChange({ ...content, jh21 })}
  />;
  if (content.slug === PRESS_SLUG) return <PressEditor
    content={content.press ?? PRESS_DEFAULT}
    index={content.seo.robotsIndex}
    onIndex={(robotsIndex) => onChange({ ...content, seo: { ...content.seo, robotsIndex } })}
    onChange={(press) => onChange({ ...content, press })}
  />;
  if (content.slug === W12_SLUG) return <W12Editor
    content={content.w12 ?? W12_DEFAULT}
    index={content.seo.robotsIndex}
    onIndex={(robotsIndex) => onChange({ ...content, seo: { ...content.seo, robotsIndex } })}
    onChange={(w12) => onChange({ ...content, w12 })}
  />;
  if (content.slug === AUTO_ROLL_SLUG) return <AutoRollEditor
    content={content.autoRoll ?? AUTO_ROLL_DEFAULT}
    index={content.seo.robotsIndex}
    onIndex={(robotsIndex) => onChange({ ...content, seo: { ...content.seo, robotsIndex } })}
    onChange={(autoRoll) => onChange({ ...content, autoRoll })}
  />;
  if (content.slug === W11B_SLUG) return <W11bEditor
    content={content.w11b ?? W11B_DEFAULT}
    index={content.seo.robotsIndex}
    onIndex={(robotsIndex) => onChange({ ...content, seo: { ...content.seo, robotsIndex } })}
    onChange={(w11b) => onChange({ ...content, w11b })}
  />;
  if (content.slug === TR_SLUG) return <TrEditor
    content={content.tr ?? TR_DEFAULT}
    index={content.seo.robotsIndex}
    onIndex={(robotsIndex) => onChange({ ...content, seo: { ...content.seo, robotsIndex } })}
    onChange={(tr) => onChange({ ...content, tr })}
  />;
  if (content.slug === ZYS_SLUG) {
    const zys = content.zys ?? ZYS_DEFAULT;
    const update = (changes: Partial<ZysContent>) => onChange({ ...content, zys: { ...zys, ...changes } });
    return <ZysEditor content={zys} onChange={update} technical={<ZysModelEditor content={zys} patch={update} />} />;
  }
  if (content.slug === ZYT_SLUG) {
    const zyt = content.zyt ?? ZYT_DEFAULT;
    const update = (changes: Partial<ZytContent>) => onChange({
      ...content, zyt: { ...zyt, ...changes }, seo: { ...content.seo, robotsIndex: changes.seo?.robotsIndex ?? content.seo.robotsIndex },
    });
    return <ZysEditor content={{ ...zyt, seo: { ...zyt.seo, robotsIndex: content.seo.robotsIndex } }} onChange={update}
      zyt technical={<ZytModelEditor content={zyt} update={update} />} architecture={<>
        <Panel title="结构热点图片" description="卡盘近景独立于 Banner 的两个整机视角。"><ZysMedia item={zyt.architecture} patch={(changes) => update({ architecture: { ...zyt.architecture, ...changes } })} /></Panel>
        {zyt.hotspots.map((point, index) => <div key={index} className="space-y-2 rounded border p-3">
          <TextField label={`定位点 ${index + 1} 标题`} value={point.title} onChange={(title) => update({ hotspots: zyt.hotspots.map((item, i) => i === index ? { ...item, title } : item) })} />
          <TextField label={`定位点 ${index + 1} 说明`} value={point.description} multiline onChange={(description) => update({ hotspots: zyt.hotspots.map((item, i) => i === index ? { ...item, description } : item) })} />
        </div>)}
      </>} />;
  }
  if (content.slug === ZYST_SLUG) {
    const zyst = { ...(content.zyst ?? ZYST_DEFAULT), seo: { ...(content.zyst ?? ZYST_DEFAULT).seo, robotsIndex: content.seo.robotsIndex } };
    const update = (changes: Partial<ZystContent>) => onChange({
      ...content, zyst: { ...zyst, ...changes },
      seo: { ...content.seo, robotsIndex: changes.seo?.robotsIndex ?? content.seo.robotsIndex },
    });
    return <ZysEditor content={zyst} onChange={update} zyst technical={<ZystModelEditor content={zyst} patch={update} />}
      architecture={zyst.hotspots.map((point, index) => <div key={index} className="space-y-2 rounded-lg border p-3">
        <TextField label={`定位点 ${index + 1} 标题`} value={point.title} onChange={(title) => update({ hotspots: zyst.hotspots.map((item, i) => i === index ? { ...item, title } : item) })} />
        <TextField label={`定位点 ${index + 1} 说明`} value={point.description} multiline onChange={(description) => update({ hotspots: zyst.hotspots.map((item, i) => i === index ? { ...item, description } : item) })} />
      </div>)} />;
  }
  return <StandardProductDetailPageEditor {...props} />;
}

function StandardProductDetailPageEditor({ content, onChange }: EditorProps) {
  const [active, setActive] = useState<TabKey>("hero");
  const isQc11k = content.slug === QC11K_SLUG;
  const isWs = content.slug === WS_SLUG;
  const folderDetail = (content.slug === HWS_SLUG || content.slug === DWS_SLUG || content.slug === QWS_SLUG || content.slug === WS_SLUG) && !!content.premiumShear;
  const nc = content.slug === WC67Y_SLUG;
  const pressBrake = content.premiumShear && (nc || content.slug === WE67K_SLUG || content.slug === WC67K_SLUG);
  const folding = isFoldingMachine(content.slug);
  const isFootShear = content.slug === "foot-shear";
  const brakeIcons = isHydraulicPressBrake(content.slug) ? pressBrakeIcons[content.slug] : undefined;
  const hideApplicationWorkpiece = shearingSlugsWithoutApplicationWorkpiece.has(content.slug);
  const tabs = allTabs.filter((tab) => {
    if (content.premiumShear && !folderDetail && ((tab.key === "core-advantages" && !nc) || tab.key === "related-products")) return false;
    if (tab.key === "workshop-fit" && (!isFootShear || !content.sections["workshop-fit"])) return false;
    if (tab.key === "optional-configurations" && isFootShear) return false;
    if (tab.key === "faq" && !content.sections.faq) return false;
    if (tab.key === "related-products" && !content.sections["related-products"]) return false;
    return true;
  }).map((tab) => {
    if (content.premiumShear && tab.key === "overview") return { ...tab, label: "Banner 第二视角" };
    if (folderDetail && tab.key === "optional-configurations") return { ...tab, label: "图纸复核" };
    if ((folding || pressBrake) && tab.key === "material-versatility") return { ...tab, label: pressBrake ? "折弯工件" : "折边工件" };
    return tab;
  });
  const tabLabel = tabs.find((tab) => tab.key === active)?.label ?? "内容";

  function patchSection<K extends SectionKey>(key: K, patch: Partial<Sections[K]>) {
    onChange({ ...content, sections: { ...content.sections, [key]: { ...content.sections[key], ...patch } } });
  }

  function renderQc11kUi() {
    const ui = content.qc11kUi;
    if (!isQc11k || !ui) return null;
    const keys = (Object.keys(qc11kUiFields) as Array<keyof Qc11kUi>)
      .filter((key) => qc11kUiFields[key][0] === active);
    if (!keys.length) return null;
    return <details key={active} open className="mb-5 rounded-lg border border-neutral-200 p-3">
      <summary className="cursor-pointer text-sm font-semibold text-neutral-950">{tabLabel} · 界面文案（{keys.length}）</summary>
      <div className="mt-3 grid gap-3">{keys.map((key) => {
        const [, label] = qc11kUiFields[key];
        return <TextField key={key} label={label} value={ui[key]} multiline={/说明|提示|注释|备注|描述/.test(label)}
          onChange={(value) => onChange({ ...content, qc11kUi: { ...ui, [key]: value } })} />;
      })}</div>
    </details>;
  }

  function renderHero() {
    const hero = content.hero;
    return <Panel title="产品 Banner" description={content.premiumShear ? "首屏采用深石墨灰背景，设备图保持完整比例。第二视角可在相应标签页编辑。" : "前台使用英文；统一使用 ZYRON 白灰工业背景，设备图保持完整比例。"}>
      <div className="grid gap-3">
        <TextField label="Banner 顶部小标题" value={hero.eyebrow} onChange={(eyebrow) => onChange({ ...content, hero: { ...hero, eyebrow } })} />
        <TextField label="Banner 主标题" value={hero.title} onChange={(title) => onChange({ ...content, hero: { ...hero, title } })} />
        <TextField label={content.premiumShear ? "Banner 下方产能提示" : "Banner 核心标语"} value={hero.tagline} onChange={(tagline) => onChange({ ...content, hero: { ...hero, tagline } })} />
        {hero.paragraphs.map((paragraph, index) => <TextField key={index} label={`Banner 说明 ${index + 1}`} value={paragraph} multiline onChange={(value) => onChange({ ...content, hero: { ...hero, paragraphs: hero.paragraphs.map((item, itemIndex) => itemIndex === index ? value : item) } })} />)}
        {!isWs ? <TextField label="卖点（每行一条，最多 3 条）" value={hero.highlights.join("\n")} multiline onChange={(value) => onChange({ ...content, hero: { ...hero, highlights: value.split("\n").map((item) => item.trim()).filter(Boolean).slice(0, 3) } })} /> : null}
        <MediaField label="设备主图" value={hero.image} alt={hero.imageAlt} onChange={(image, imageAlt) => onChange({ ...content, hero: { ...hero, image, imageAlt: imageAlt ?? hero.imageAlt } })} />
        <TextField label="设备主图 ALT" value={hero.imageAlt} onChange={(imageAlt) => onChange({ ...content, hero: { ...hero, imageAlt } })} />
        {!isWs ? <>
        <TextField label="设备主图说明" value={hero.imageCaption} onChange={(imageCaption) => onChange({ ...content, hero: { ...hero, imageCaption } })} />
        <div className="grid grid-cols-2 gap-3"><Field label="图片位置"><select aria-label="图片位置" value={hero.imagePosition} onChange={(event) => onChange({ ...content, hero: { ...hero, imagePosition: event.target.value as typeof hero.imagePosition } })} className={inputClass}><option value="center">居中</option><option value="top">顶部</option><option value="bottom">底部</option><option value="left">左侧</option><option value="right">右侧</option></select></Field><Field label="图片缩放"><input aria-label="图片缩放" type="number" min="0.5" max="1.5" step="0.05" value={hero.imageScale} onChange={(event) => onChange({ ...content, hero: { ...hero, imageScale: Number(event.target.value) } })} className={inputClass} /></Field></div>
        </> : null}
        <div className="grid grid-cols-2 gap-3"><TextField label="主按钮文字" value={hero.primaryCta.label} onChange={(label) => onChange({ ...content, hero: { ...hero, primaryCta: { ...hero.primaryCta, label } } })} /><TextField label="主按钮链接" value={hero.primaryCta.href} onChange={(href) => onChange({ ...content, hero: { ...hero, primaryCta: { ...hero.primaryCta, href } } })} /></div>
        <div className="grid grid-cols-2 gap-3"><TextField label="次按钮文字" value={hero.secondaryCta.label} onChange={(label) => onChange({ ...content, hero: { ...hero, secondaryCta: { ...hero.secondaryCta, label } } })} /><TextField label="次按钮链接" value={hero.secondaryCta.href} onChange={(href) => onChange({ ...content, hero: { ...hero, secondaryCta: { ...hero.secondaryCta, href } } })} /></div>
      </div>
    </Panel>;
  }

  function renderLinks(key: "product-details" | "technical-specifications") {
    const links = content.sections[key].links;
    if (!links) return null;
    return <div className="grid gap-3">{links.map((link, index) => <div key={index} className="grid gap-2 rounded border p-3 sm:grid-cols-2">
      <TextField label="内部链接文字" value={link.label} onChange={(label) => patchSection(key, { links: links.map((item, i) => i === index ? { ...item, label } : item) })} />
      <TextField label="内部链接地址" value={link.href} onChange={(href) => patchSection(key, { links: links.map((item, i) => i === index ? { ...item, href } : item) })} />
    </div>)}</div>;
  }

  function renderFaq() {
    const section = content.sections.faq;
    if (!section) return null;
    return <Panel title="Product FAQ" description="编辑独立问题、英文答案和显示顺序。">
      <HeadingFields section={section} onChange={(patch) => patchSection("faq", patch)} />
      {section.items.map((item, index) => <article key={item.id} className="grid gap-2 rounded border p-3">
        <ListActions index={index} count={section.items.length} onMove={(direction) => patchSection("faq", { items: move(section.items, index, direction) })} onDelete={() => patchSection("faq", { items: section.items.filter((entry) => entry.id !== item.id) })} />
        <TextField label="问题" value={item.question} onChange={(question) => patchSection("faq", { items: section.items.map((entry) => entry.id === item.id ? { ...entry, question } : entry) })} />
        <TextField label="答案" value={item.answer} multiline onChange={(answer) => patchSection("faq", { items: section.items.map((entry) => entry.id === item.id ? { ...entry, answer } : entry) })} />
      </article>)}
      {section.items.length < 12 ? <AddButton label="新增问答" onClick={() => patchSection("faq", { items: [...section.items, { id: makeId("faq"), question: "New question", answer: "Add an answer." }] })} /> : null}
    </Panel>;
  }

  function renderOverview() {
    const section = content.sections.overview;
    const hero = content.hero;
    if (content.premiumShear) return <Panel title="Banner 第二视角" description="编辑首屏图片切换中的第二张设备图片。">
      <MediaField label="Banner 第二视角图片" value={section.image.src} alt={section.image.alt} onChange={(src, alt) => patchSection("overview", { image: { ...section.image, src, alt: alt ?? section.image.alt } })} />
      <TextField label="Banner 第二视角 ALT" value={section.image.alt} onChange={(alt) => patchSection("overview", { image: { ...section.image, alt } })} />
      {isQc11k ? <TextField label="Banner 第二视角图片说明" value={section.image.caption}
        onChange={(caption) => patchSection("overview", { image: { ...section.image, caption } })} /> : null}
      {(content.slug === QWS_SLUG || content.slug === WS_SLUG) ? <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={!hero.hideSecondaryView}
            onChange={(event) => onChange({ ...content, hero: { ...hero, hideSecondaryView: !event.target.checked } })} />
          展示第二视角
        </label>
        <button type="button" className="rounded border px-3 py-2 text-xs"
          disabled={!hero.image || !section.image.src || hero.image === section.image.src}
          onClick={() => onChange({
            ...content,
            hero: { ...hero, image: section.image.src, imageAlt: section.image.alt, imageCaption: section.image.caption },
            seo: content.seo.openGraphImage === hero.image
              ? { ...content.seo, openGraphImage: section.image.src, openGraphImageAlt: section.image.alt }
              : content.seo,
            sections: { ...content.sections, overview: { ...section, image: { src: hero.image, alt: hero.imageAlt, caption: hero.imageCaption } } },
          })}>
          交换主图和第二视角
        </button>
      </div> : null}
    </Panel>;
    return <Panel title="Overview" description="编辑概览正文、关键参数摘要和右侧图片。">
      <HeadingFields section={section} onChange={(patch) => patchSection("overview", patch)} />
      <TextField label="概览正文（每行一段）" value={section.paragraphs.join("\n")} multiline onChange={(value) => patchSection("overview", { paragraphs: value.split("\n").map((item) => item.trim()).filter(Boolean) })} />
      {section.highlights.map((item, index) => <div key={index} className="grid grid-cols-2 gap-3 rounded-lg border p-3"><TextField label={`参数名称 ${index + 1}`} value={item.label} onChange={(label) => patchSection("overview", { highlights: section.highlights.map((entry, itemIndex) => itemIndex === index ? { ...entry, label } : entry) })} /><TextField label={`参数值 ${index + 1}`} value={item.value} onChange={(value) => patchSection("overview", { highlights: section.highlights.map((entry, itemIndex) => itemIndex === index ? { ...entry, value } : entry) })} />{brakeIcons ? <IconField value={item.iconKey ?? pressBrakeIconFor(brakeIcons.overview, item.label, "sliders")} onChange={(iconKey) => patchSection("overview", { highlights: section.highlights.map((entry, i) => i === index ? { ...entry, iconKey } : entry) })} /> : item.image !== undefined ? <><MediaField label="概览卡图片" value={item.image} alt={item.imageAlt ?? ""} onChange={(image, alt) => patchSection("overview", { highlights: section.highlights.map((entry, i) => i === index ? { ...entry, image, imageAlt: alt ?? entry.imageAlt } : entry) })} /><TextField label="概览卡图片 ALT" value={item.imageAlt ?? ""} onChange={(imageAlt) => patchSection("overview", { highlights: section.highlights.map((entry, i) => i === index ? { ...entry, imageAlt } : entry) })} /></> : null}</div>)}
      <AddButton label="新增概览参数" onClick={() => patchSection("overview", { highlights: [...section.highlights, { label: "New item", value: "Value" }] })} />
      <MediaField label="概览图片" value={section.image.src} alt={section.image.alt} onChange={(src, alt) => patchSection("overview", { image: { ...section.image, src, alt: alt ?? section.image.alt } })} />
      <TextField label="概览图片 ALT" value={section.image.alt} onChange={(alt) => patchSection("overview", { image: { ...section.image, alt } })} />
      <TextField label="概览图片说明" value={section.image.caption} onChange={(caption) => patchSection("overview", { image: { ...section.image, caption } })} />
    </Panel>;
  }

  function renderAdvantages() {
    const section = content.sections["core-advantages"];
    return <Panel title="Core Advantages" description={nc ? "编辑工程说明下方展示的核心优势。" : "优势可排序，并可为每项配置独立图片。"}><HeadingFields section={section} onChange={(patch) => patchSection("core-advantages", patch)} />
      {section.items.map((item, index) => <article key={item.id} className="space-y-3 rounded-lg border p-3"><div className="flex items-center justify-between"><strong className="text-xs">优势 {index + 1}</strong><ListActions index={index} count={section.items.length} onMove={(direction) => patchSection("core-advantages", { items: move(section.items, index, direction) })} onDelete={() => patchSection("core-advantages", { items: section.items.filter((_, itemIndex) => itemIndex !== index) })} /></div><TextField label="优势标题" value={item.title} onChange={(title) => patchSection("core-advantages", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, title } : entry) })} /><TextField label="优势说明" value={item.description} multiline onChange={(description) => patchSection("core-advantages", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, description } : entry) })} />{brakeIcons ? <IconField value={item.iconKey ?? pressBrakeIconFor(brakeIcons.advantages, item.title, "wrench")} onChange={(iconKey) => patchSection("core-advantages", { items: section.items.map((entry, i) => i === index ? { ...entry, iconKey } : entry) })} /> : nc || content.slug === QWS_SLUG || content.slug === WS_SLUG ? null : <><MediaField label="优势图片" value={item.image} alt={item.imageAlt} onChange={(image, imageAlt) => patchSection("core-advantages", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, image, imageAlt: imageAlt ?? entry.imageAlt } : entry) })} /><TextField label="优势图片 ALT" value={item.imageAlt} onChange={(imageAlt) => patchSection("core-advantages", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, imageAlt } : entry) })} /></>}</article>)}
      <AddButton label="新增核心优势" onClick={() => patchSection("core-advantages", { items: [...section.items, { id: makeId("advantage"), title: "New advantage", description: "Add verified product-specific content.", image: "", imageAlt: "" }] })} />
    </Panel>;
  }

  function renderDetails() {
    const section = content.sections["product-details"];
    return <Panel title="Product Details" description="管理产品细节图、ALT、说明与对应技术文字。"><HeadingFields section={section} onChange={(patch) => patchSection("product-details", patch)} />{renderLinks("product-details")}
      {folding && !isWs && section.machineFigure ? <><MediaField label="部件示意整机图" value={section.machineFigure.src} alt={section.machineFigure.alt} onChange={(src, alt) => patchSection("product-details", { machineFigure: { ...section.machineFigure!, src, alt: alt ?? section.machineFigure!.alt } })} /><TextField label="部件示意整机图 ALT" value={section.machineFigure.alt} onChange={(alt) => patchSection("product-details", { machineFigure: { ...section.machineFigure!, alt } })} /></> : null}
      {section.items.map((item, index) => <article key={item.id} className="space-y-3 rounded-lg border p-3"><div className="flex items-center justify-between"><strong className="text-xs">细节 {index + 1}</strong><ListActions index={index} count={section.items.length} onMove={(direction) => patchSection("product-details", { items: move(section.items, index, direction) })} onDelete={() => patchSection("product-details", { items: section.items.filter((_, itemIndex) => itemIndex !== index) })} /></div><TextField label="部件名称" value={item.componentName} onChange={(componentName) => patchSection("product-details", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, componentName } : entry) })} /><TextField label="技术说明" value={item.technicalDescription} multiline onChange={(technicalDescription) => patchSection("product-details", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, technicalDescription } : entry) })} /><MediaField label="细节图片" value={item.image} alt={item.alt} recommendedSize="1448 × 1086 px（4:3）" onChange={(image, alt) => patchSection("product-details", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, image, alt: alt ?? entry.alt } : entry) })} /><TextField label="图片 ALT" value={item.alt} onChange={(alt) => patchSection("product-details", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, alt } : entry) })} /><TextField label={content.premiumShear ? "部件缩略图短标题" : "图片说明"} value={item.caption} onChange={(caption) => patchSection("product-details", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, caption } : entry) })} /></article>)}
      <AddButton label="新增产品细节" onClick={() => patchSection("product-details", { items: [...section.items, { id: makeId("detail"), image: content.hero.image, alt: content.hero.imageAlt, caption: "", componentName: "New detail", technicalDescription: "Add verified technical detail." }] })} />
    </Panel>;
  }

  function renderMaterials() {
    const section = content.sections["material-versatility"];
    function updateCapability(index: number, capability: string) {
      patchSection("material-versatility", { items: section.items.map((item, i) => {
        if (i !== index) return item;
        // The QC11K template renders matching capability and limitation text only once.
        const linked = isQc11k && item.limitations === item.capability;
        return { ...item, capability, limitations: linked ? capability : item.limitations };
      }) });
    }
    const qws = content.slug === QWS_SLUG;
    const ws = content.slug === WS_SLUG;
    return <Panel title={pressBrake ? "Formed Parts" : folding ? "Folded Parts" : "Material Versatility"} description={qws || ws ? "绑定的图片会在本页显示。预设工件可从媒体库匹配，也可在此更换或移除。" : folderDetail ? "选择工件图片后，确认当前图片可在官网公开使用。" : pressBrake ? "编辑折弯工件的图片、说明和技术文章链接。" : folding ? "编辑工件名称、说明和图片资料。正式站仅显示已通过来源及适用性审核的工件图片。" : "只有经过核实的材料能力才应标记为已验证。"}><HeadingFields section={section} onChange={(patch) => patchSection("material-versatility", patch)} />
      {isQc11k ? <p className="text-xs leading-5 text-neutral-500">当“适用能力”和“限制说明”相同时，修改适用能力会同步更新两项，前台只显示一次。如需补充限制条件，请单独修改限制说明。</p> : null}
      {section.items.map((item, index) => <article key={item.id} className="space-y-3 rounded-lg border p-3"><div className="flex items-center justify-between"><strong className="text-xs">{folding || pressBrake ? "工件" : "材料"} {index + 1}</strong><ListActions index={index} count={section.items.length} onMove={(direction) => patchSection("material-versatility", { items: move(section.items, index, direction) })} onDelete={() => patchSection("material-versatility", { items: section.items.filter((_, itemIndex) => itemIndex !== index) })} /></div><TextField label={folding || pressBrake ? "工件名称" : "材料名称"} value={item.material} onChange={(material) => patchSection("material-versatility", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, material } : entry) })} />
        <TextField label={folding || pressBrake ? "工件英文说明" : "适用能力"} value={item.capability} multiline onChange={(capability) => updateCapability(index, capability)} />
        <TextField label="限制说明" value={item.limitations} multiline onChange={(limitations) => patchSection("material-versatility", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, limitations } : entry) })} /><MediaField label={folding || pressBrake ? "工件图片" : "材料图片"} value={item.image} alt={item.imageAlt} onChange={(image, imageAlt) => patchSection("material-versatility", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, image, imageAlt: imageAlt ?? entry.imageAlt, ...(qws || ws ? { approvedImage: image } : {}) } : entry) })} /><TextField label={folding || pressBrake ? "工件图片 ALT" : "材料图片 ALT"} value={item.imageAlt} onChange={(imageAlt) => patchSection("material-versatility", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, imageAlt } : entry) })} /><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={item.verified} onChange={(event) => patchSection("material-versatility", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, verified: event.target.checked } : entry) })} />数据已经核实</label>{(qws || ws) && !item.image ? <label className="flex items-center gap-2 text-xs">
        <input type="checkbox" checked={item.approvedImage !== ""}
          onChange={(event) => patchSection("material-versatility", { items: section.items.map((entry, i) => i === index ? { ...entry, approvedImage: event.target.checked ? undefined : "" } : entry) })} />
        无绑定时使用媒体库中的对应工件图
      </label> : null}{folderDetail && !qws ? <label className="flex items-center gap-2 text-xs">
        <input type="checkbox" disabled={!item.image} checked={Boolean(item.image && (ws ? item.approvedImage !== "" : item.approvedImage === item.image))}
          onChange={(event) => patchSection("material-versatility", { items: section.items.map((entry, i) => i === index ? { ...entry, approvedImage: event.target.checked ? item.image : ws ? "" : undefined } : entry) })} />
        当前工件图片已获公开使用授权
      </label> : null}</article>)}
      <AddButton label={pressBrake ? "新增工件" : "新增适用材料"} onClick={() => patchSection("material-versatility", { items: [...section.items, { id: makeId("material"), material: "New material", capability: "Add verified capability.", limitations: "Confirm before production.", verified: false, image: "", imageAlt: "" }] })} />
      {pressBrake || folderDetail ? section.links?.map((link, index) => <div key={index} className="grid grid-cols-2 gap-3">
        <TextField label={`技术文章 ${index + 1} 连结文字`} value={link.label} onChange={(label) => patchSection("material-versatility", { links: section.links?.map((entry, i) => i === index ? { ...entry, label } : entry) })} />
        <TextField label={`技术文章 ${index + 1} 地址`} value={link.href} onChange={(href) => patchSection("material-versatility", { links: section.links?.map((entry, i) => i === index ? { ...entry, href } : entry) })} />
      </div>) : null}
      <TextField label={pressBrake ? "工件模块注释" : "材料模块注释"} value={section.note} multiline onChange={(note) => patchSection("material-versatility", { note })} />
    </Panel>;
  }

  function renderSpecifications() {
    const section = content.sections["technical-specifications"];
    const updateColumn = (index: number, patch: Partial<(typeof section.columns)[number]>) => patchSection("technical-specifications", { columns: section.columns.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item) });
    const addColumn = () => {
      const key = makeId("column");
      patchSection("technical-specifications", { columns: [...section.columns, { key, label: "New column", unit: "" }], rows: section.rows.map((row) => ({ ...row, cells: { ...row.cells, [key]: "" } })) });
    };
    const removeColumn = (index: number) => {
      const key = section.columns[index].key;
      patchSection("technical-specifications", { columns: section.columns.filter((_, itemIndex) => itemIndex !== index), rows: section.rows.map((row) => ({ ...row, cells: Object.fromEntries(Object.entries(row.cells).filter(([cellKey]) => cellKey !== key)) })) });
    };
    return <Panel title="Technical Specifications" description={content.premiumShear ? "这里的参数行同时用于前台选型、对比、打印、CSV 和询盘。更新数值时请保留现有参数列。" : "所有值和单位均按原始真实数据保存；可视化增加、删除和排序行列。"}><HeadingFields section={section} onChange={(patch) => patchSection("technical-specifications", patch)} />{renderLinks("technical-specifications")}
      <div className="space-y-3"><h4 className="text-xs font-semibold">参数列</h4>{section.columns.map((column, index) => <div key={column.key} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[1fr_0.7fr_auto]"><TextField label={`列 ${index + 1} 名称`} value={column.label} onChange={(label) => updateColumn(index, { label })} /><TextField label={`列 ${index + 1} 单位`} value={column.unit} onChange={(unit) => updateColumn(index, { unit })} /><button type="button" aria-label={`删除参数列 ${index + 1}`} onClick={() => removeColumn(index)} className="mt-5 rounded border p-2 text-red-600"><Trash2 className="size-4" /></button></div>)}<AddButton label="新增参数列" onClick={addColumn} /></div>
      <div className="space-y-3"><h4 className="text-xs font-semibold">参数行</h4>{section.rows.map((row, rowIndex) => <div key={row.id} className="rounded-lg border p-3"><div className="mb-2 flex items-center justify-between"><strong className="text-xs">第 {rowIndex + 1} 行</strong><div className="flex gap-1"><button type="button" aria-label={`上移参数行 ${rowIndex + 1}`} onClick={() => patchSection("technical-specifications", { rows: move(section.rows, rowIndex, -1) })} className="rounded border p-1.5"><ArrowUp className="size-4" /></button><button type="button" aria-label={`下移参数行 ${rowIndex + 1}`} onClick={() => patchSection("technical-specifications", { rows: move(section.rows, rowIndex, 1) })} className="rounded border p-1.5"><ArrowDown className="size-4" /></button><button type="button" aria-label={`删除参数行 ${rowIndex + 1}`} onClick={() => patchSection("technical-specifications", { rows: section.rows.filter((_, index) => index !== rowIndex) })} className="rounded border p-1.5 text-red-600"><Trash2 className="size-4" /></button></div></div><div className="grid gap-2">{section.columns.map((column) => <TextField key={column.key} label={`${column.label}${column.unit ? ` (${column.unit})` : ""}`} value={row.cells[column.key] ?? ""} onChange={(value) => patchSection("technical-specifications", { rows: section.rows.map((entry, index) => index === rowIndex ? { ...entry, cells: { ...entry.cells, [column.key]: value } } : entry) })} />)}</div></div>)}<AddButton label="新增参数行" onClick={() => patchSection("technical-specifications", { rows: [...section.rows, { id: makeId("specification"), cells: Object.fromEntries(section.columns.map((column) => [column.key, ""])) }] })} /></div>
      <TextField label="参数表注释" value={section.note} multiline onChange={(note) => patchSection("technical-specifications", { note })} />
    </Panel>;
  }

  function renderWorkshop() {
    const section = content.sections["workshop-fit"];
    if (!section) return null;
    return <Panel title="Workshop Fit" description="尺寸图与余量计算使用技术参数中的整机尺寸。">
      <HeadingFields section={section} onChange={(patch) => patchSection("workshop-fit", patch)} />
      <TextField label="空间计算标题" value={section.calculatorTitle} onChange={(calculatorTitle) => patchSection("workshop-fit", { calculatorTitle })} />
      <TextField label="车间预留说明" value={section.note} multiline onChange={(note) => patchSection("workshop-fit", { note })} />
    </Panel>;
  }

  function renderOptions() {
    const section = content.sections["optional-configurations"];
    if (folderDetail) return <Panel title="Drawing Review" description="编辑询价前的图纸与安装信息核对项。">
      <HeadingFields section={section} onChange={(patch) => patchSection("optional-configurations", patch)} />
      {section.items.map((item, index) => <article key={item.id} className="space-y-3 rounded-lg border p-3">
        <div className="flex justify-between"><strong className="text-xs">复核项 {index + 1}</strong>
          <ListActions index={index} count={section.items.length}
            onMove={(direction) => patchSection("optional-configurations", { items: move(section.items, index, direction) })}
            onDelete={() => patchSection("optional-configurations", { items: section.items.filter((_, i) => i !== index) })} />
        </div>
        <TextField label="复核项名称" value={item.title} onChange={(title) => patchSection("optional-configurations", { items: section.items.map((entry, i) => i === index ? { ...entry, title } : entry) })} />
        <TextField label="复核项说明" value={item.description} multiline onChange={(description) => patchSection("optional-configurations", { items: section.items.map((entry, i) => i === index ? { ...entry, description } : entry) })} />
      </article>)}
      <AddButton label="新增图纸复核项" onClick={() => patchSection("optional-configurations", { items: [...section.items, {
        id: makeId("drawing-review"), title: "New review item", description: "Describe what the drawing should show.",
        image: "", imageAlt: "", compatibleModels: [], availability: "optional",
      }] })} />
    </Panel>;
    return <Panel title="Optional Configurations" description="编辑配置、图片、兼容型号和可用状态。"><HeadingFields section={section} onChange={(patch) => patchSection("optional-configurations", patch)} />{section.items.map((item, index) => <article key={item.id} className="space-y-3 rounded-lg border p-3"><div className="flex items-center justify-between"><strong className="text-xs">配置 {index + 1}</strong><ListActions index={index} count={section.items.length} onMove={(direction) => patchSection("optional-configurations", { items: move(section.items, index, direction) })} onDelete={() => patchSection("optional-configurations", { items: section.items.filter((_, itemIndex) => itemIndex !== index) })} /></div>{content.premiumShear ? <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={!!item.premiumHidden} onChange={(event) => patchSection("optional-configurations", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, premiumHidden: event.target.checked } : entry) })} />前台隐藏此配置</label> : null}<TextField label="配置名称" value={item.title} onChange={(title) => patchSection("optional-configurations", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, title } : entry) })} /><TextField label="配置说明" value={item.description} multiline onChange={(description) => patchSection("optional-configurations", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, description } : entry) })} /><MediaField label="配置图片" value={item.image} alt={item.imageAlt} onChange={(image, imageAlt) => patchSection("optional-configurations", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, image, imageAlt: imageAlt ?? entry.imageAlt } : entry) })} /><TextField label="图片 ALT" value={item.imageAlt} onChange={(imageAlt) => patchSection("optional-configurations", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, imageAlt } : entry) })} /><TextField label="兼容型号（逗号分隔）" value={item.compatibleModels.join(", ")} onChange={(value) => patchSection("optional-configurations", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, compatibleModels: value.split(",").map((model) => model.trim()).filter(Boolean) } : entry) })} /><Field label="可用状态"><select aria-label="可用状态" value={item.availability} onChange={(event) => patchSection("optional-configurations", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, availability: event.target.value as typeof item.availability } : entry) })} className={inputClass}><option value="standard">标准</option><option value="optional">可选</option><option value="custom">定制</option></select></Field></article>)}<AddButton label="新增可选配置" onClick={() => patchSection("optional-configurations", { items: [...section.items, { id: makeId("option"), title: "New configuration", description: "Add verified configuration details.", image: "", imageAlt: "", compatibleModels: [], availability: "optional" }] })} /></Panel>;
  }

  function renderApplications() {
    const section = content.sections["industry-applications"];
    const ws = content.slug === WS_SLUG;
    return <Panel title="Industry Applications" description={hideApplicationWorkpiece ? "每个行业应用可以独立设置图片和真实链接。" : "每个行业应用可以独立设置图片、产品/工件和真实链接。"}><HeadingFields section={section} onChange={(patch) => patchSection("industry-applications", patch)} />{section.items.map((item, index) => <article key={item.id} className="space-y-3 rounded-lg border p-3"><div className="flex items-center justify-between"><strong className="text-xs">应用 {index + 1}</strong><ListActions index={index} count={section.items.length} onMove={(direction) => patchSection("industry-applications", { items: move(section.items, index, direction) })} onDelete={() => patchSection("industry-applications", { items: section.items.filter((_, itemIndex) => itemIndex !== index) })} /></div><TextField label="行业/应用标题" value={item.title} onChange={(title) => patchSection("industry-applications", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, title } : entry) })} /><TextField label="应用说明" value={item.description} multiline onChange={(description) => patchSection("industry-applications", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, description } : entry) })} />{hideApplicationWorkpiece ? null : <TextField label="对应产品或工件" value={item.productOrPart} onChange={(productOrPart) => patchSection("industry-applications", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, productOrPart } : entry) })} />}<MediaField label="应用图片" value={item.image} alt={item.imageAlt} onChange={(image, imageAlt) => patchSection("industry-applications", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, image, imageAlt: imageAlt ?? entry.imageAlt, ...(ws ? { approvedImage: image } : {}) } : entry) })} /><TextField label="图片 ALT" value={item.imageAlt} onChange={(imageAlt) => patchSection("industry-applications", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, imageAlt } : entry) })} /><TextField label="详情链接" value={item.href} onChange={(href) => patchSection("industry-applications", { items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, href } : entry) })} />{folderDetail || item.linkLabel !== undefined ? <TextField label="链接文字" value={item.linkLabel ?? ""} onChange={(linkLabel) => patchSection("industry-applications", { items: section.items.map((entry, i) => i === index ? { ...entry, linkLabel } : entry) })} /> : null}{folderDetail ? <label className="flex items-center gap-2 text-xs">
      <input type="checkbox" disabled={!item.image} checked={ws ? Boolean(item.image && item.approvedImage !== "") : Boolean(item.image && item.approvedImage === item.image)}
        onChange={(event) => patchSection("industry-applications", { items: section.items.map((entry, i) => i === index ? { ...entry, approvedImage: event.target.checked ? item.image || undefined : ws ? "" : undefined } : entry) })} />
      当前行业图片已获公开使用授权
    </label> : null}</article>)}<AddButton label="新增行业应用" onClick={() => patchSection("industry-applications", { items: [...section.items, { id: makeId("application"), title: "New application", description: "Add verified application content.", productOrPart: hideApplicationWorkpiece ? "Application" : "Workpiece", image: "", imageAlt: "", href: `/products/${content.slug}` }] })} /></Panel>;
  }

  function renderRelatedProducts() {
    const section = content.sections["related-products"];
    if (!section) return null;
    const patchRelated = (patch: Partial<typeof section>) => onChange({
      ...content,
      sections: {
        ...content.sections,
        "related-products": { ...section, ...patch },
      },
    });

    return <Panel title="Related Machines" description="编辑了解更多模块的标题、设备卡片、图片、链接和按钮文字。">
      <div className="grid gap-3">
        <BufferedTextField label="顶部小标题" value={section.eyebrow} onCommit={(eyebrow) => patchRelated({ eyebrow })} />
        <BufferedTextField label="模块主标题" value={section.title} onCommit={(title) => patchRelated({ title })} />
        <BufferedTextField label="模块说明" value={section.description} multiline onCommit={(description) => patchRelated({ description })} />
      </div>
      {section.items.map((item, index) => <article key={item.id} className="space-y-3 rounded-lg border p-3">
        <div className="flex items-center justify-between"><strong className="text-xs">关联设备 {index + 1}</strong><ListActions index={index} count={section.items.length} onMove={(direction) => patchRelated({ items: move(section.items, index, direction) })} onDelete={() => patchRelated({ items: section.items.filter((_, itemIndex) => itemIndex !== index) })} /></div>
        <BufferedTextField label="关联设备名称" value={item.title} onCommit={(title) => patchRelated({ items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, title } : entry) })} />
        <BufferedTextField label="关联设备说明" value={item.description} multiline onCommit={(description) => patchRelated({ items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, description } : entry) })} />
        <BufferedMediaField label="关联设备图片" value={item.image} alt={item.imageAlt} onChange={(image, imageAlt) => patchRelated({ items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, image, imageAlt: imageAlt ?? entry.imageAlt } : entry) })} />
        <BufferedTextField label="关联设备图片 ALT" value={item.imageAlt} onCommit={(imageAlt) => patchRelated({ items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, imageAlt } : entry) })} />
        <BufferedTextField label="产品链接" value={item.href} onCommit={(href) => patchRelated({ items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, href } : entry) })} />
        <BufferedTextField label="按钮文字" value={item.ctaLabel} onCommit={(ctaLabel) => patchRelated({ items: section.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, ctaLabel } : entry) })} />
      </article>)}
      <AddButton label="新增关联设备" onClick={() => patchRelated({ items: [...section.items, { id: makeId("related"), title: "New machine", description: "Add verified product guidance.", image: content.hero.image, imageAlt: content.hero.imageAlt, href: "/products", ctaLabel: "Learn More" }] })} />
    </Panel>;
  }

  function renderQuote() {
    const section = content.sections["request-a-quote"];
    const fieldKeys = Object.keys(section.fields) as Array<keyof typeof section.fields>;
    return <Panel title="Request a Quote" description="该模块继续使用现有真实询盘接口；这里编辑展示文字和字段要求。"><HeadingFields section={section} onChange={(patch) => patchSection("request-a-quote", patch)} />{section.services.map((item, index) => <div key={item.id} className="grid gap-2 rounded-lg border p-3"><TextField label="序号" value={item.number} onChange={(number) => patchSection("request-a-quote", { services: section.services.map((entry, itemIndex) => itemIndex === index ? { ...entry, number } : entry) })} /><TextField label="服务标题" value={item.title} onChange={(title) => patchSection("request-a-quote", { services: section.services.map((entry, itemIndex) => itemIndex === index ? { ...entry, title } : entry) })} /><TextField label="服务说明" value={item.description} multiline onChange={(description) => patchSection("request-a-quote", { services: section.services.map((entry, itemIndex) => itemIndex === index ? { ...entry, description } : entry) })} />{!brakeIcons && item.image !== undefined ? <><MediaField label="询盘说明配图" value={item.image} alt={item.imageAlt ?? ""} onChange={(image, alt) => patchSection("request-a-quote", { services: section.services.map((entry, i) => i === index ? { ...entry, image, imageAlt: alt ?? entry.imageAlt } : entry) })} /><TextField label="询盘说明配图 ALT" value={item.imageAlt ?? ""} onChange={(imageAlt) => patchSection("request-a-quote", { services: section.services.map((entry, i) => i === index ? { ...entry, imageAlt } : entry) })} /></> : null}</div>)}<AddButton label="新增服务步骤" onClick={() => patchSection("request-a-quote", { services: [...section.services, { id: makeId("service"), number: String(section.services.length + 1).padStart(2, "0"), title: "New service", description: "Add service details." }] })} /><TextField label="表单标题" value={section.formHeading} onChange={(formHeading) => patchSection("request-a-quote", { formHeading })} /><TextField label="表单说明" value={section.formDescription} multiline onChange={(formDescription) => patchSection("request-a-quote", { formDescription })} /><TextField label="提交按钮文字" value={section.submitLabel} onChange={(submitLabel) => patchSection("request-a-quote", { submitLabel })} /><TextField label="提交成功提示" value={section.successMessage} onChange={(successMessage) => patchSection("request-a-quote", { successMessage })} /><div className="space-y-3">{fieldKeys.map((key) => <div key={key} className="grid gap-2 rounded-lg border p-3"><strong className="text-xs uppercase">{key}</strong><TextField label="字段名称" value={section.fields[key].label} onChange={(label) => patchSection("request-a-quote", { fields: { ...section.fields, [key]: { ...section.fields[key], label } } })} /><TextField label="占位文字" value={section.fields[key].placeholder} onChange={(placeholder) => patchSection("request-a-quote", { fields: { ...section.fields, [key]: { ...section.fields[key], placeholder } } })} /><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={section.fields[key].required} onChange={(event) => patchSection("request-a-quote", { fields: { ...section.fields, [key]: { ...section.fields[key], required: event.target.checked } } })} />必填</label></div>)}</div></Panel>;
  }

  function renderSeo() {
    const seo = content.seo;
    return <Panel title="SEO 设置" description="发布后由服务端输出，不覆盖网站其他页面的 SEO。"><TextField label="SEO 标题" value={seo.title} onChange={(title) => onChange({ ...content, seo: { ...seo, title } })} />{isQc11k || seo.targetKeyword !== undefined ? <TextField label="目标关键词" value={seo.targetKeyword ?? ""} onChange={(targetKeyword) => onChange({ ...content, seo: { ...seo, targetKeyword } })} /> : null}<TextField label="SEO 描述" value={seo.description} multiline onChange={(description) => onChange({ ...content, seo: { ...seo, description } })} /><TextField label="Canonical 路径" value={seo.canonical} onChange={(canonical) => onChange({ ...content, seo: { ...seo, canonical } })} /><MediaField label="社交分享图片" value={seo.openGraphImage} alt={seo.openGraphImageAlt} onChange={(openGraphImage, openGraphImageAlt) => onChange({ ...content, seo: { ...seo, openGraphImage, openGraphImageAlt: openGraphImageAlt ?? seo.openGraphImageAlt } })} /><TextField label="社交分享图片 ALT" value={seo.openGraphImageAlt} onChange={(openGraphImageAlt) => onChange({ ...content, seo: { ...seo, openGraphImageAlt } })} /><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={seo.robotsIndex} onChange={(event) => onChange({ ...content, seo: { ...seo, robotsIndex: event.target.checked } })} />允许搜索引擎收录</label></Panel>;
  }

  const panels: Record<TabKey, () => ReactNode> = {
    hero: renderHero,
    overview: renderOverview,
    "core-advantages": renderAdvantages,
    "product-details": renderDetails,
    "material-versatility": renderMaterials,
    "technical-specifications": renderSpecifications,
    "workshop-fit": renderWorkshop,
    "optional-configurations": renderOptions,
    "industry-applications": renderApplications,
    faq: renderFaq,
    "related-products": renderRelatedProducts,
    "request-a-quote": renderQuote,
    seo: renderSeo,
  };

  return <div>
    <div className={`mb-4 rounded-lg border px-3 py-2 text-xs ${content.migrationStatus === "ready" ? "border-green-200 bg-green-50 text-green-800" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <strong>{content.migrationStatus === "ready" ? "迁移数据已通过发布检查" : "迁移草稿需要人工核对"}</strong>
        {content.migrationStatus === "needs-review" ? <button
          type="button"
          onClick={() => onChange({ ...content, migrationStatus: "ready", reviewNotes: [] })}
          className="min-h-9 rounded-lg border border-amber-400 bg-white px-3 font-semibold text-amber-950 transition hover:border-[#80C900] hover:text-[#416500] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#80C900]"
        >标记为已核对</button> : null}
      </div>
      {content.reviewNotes.length ? <ul className="mt-2 list-disc pl-4">{content.reviewNotes.map((note) => <li key={note}>{note}</li>)}</ul> : null}
    </div>
    <div role="tablist" aria-label="产品详情页编辑模块" className="mb-5 flex gap-2 overflow-x-auto pb-2">{tabs.map((tab) => <button key={tab.key} type="button" role="tab" aria-selected={active === tab.key} onClick={() => setActive(tab.key)} className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold ${active === tab.key ? "bg-[#80C900] text-[#1c250f]" : "bg-neutral-100 text-neutral-600"}`}>{tab.label}</button>)}</div>
    <div role="tabpanel" aria-label={tabLabel}>{renderQc11kUi()}{panels[active]()}</div>
  </div>;
}

const zysTabs = [
  ["hero", "Banner"], ["product-details", "核心部件"], ["technical-specifications", "型号与参数"],
  ["test-cut", "切割样件"], ["optional-configurations", "激光器与切割头"],
  ["industry-applications", "行业应用"], ["faq", "FAQ"], ["request-a-quote", "询价"],
  ["seo", "SEO"],
] as const;

type ZysEditorTab = (typeof zysTabs)[number][0];

function ZysEditableList<T>({
  items, onChange, create, max, render, fixed = false,
}: {
  items: T[];
  onChange(items: T[]): void;
  create(): T;
  max: number;
  fixed?: boolean;
  render(item: T, patch: (update: Partial<T>) => void): ReactNode;
}) {
  return <div className="space-y-3">
    {items.map((item, index) => <article key={index} className="space-y-2 rounded-lg border p-3">
      <div className="flex items-center justify-between"><strong className="text-xs">项目 {index + 1}</strong>
        {!fixed && <ListActions index={index} count={items.length} onMove={(direction) => onChange(move(items, index, direction))} onDelete={() => onChange(items.filter((_, i) => i !== index))} />}
      </div>
      {render(item, (patch) => onChange(items.map((entry, i) => i === index ? { ...entry, ...patch } : entry)))}
    </article>)}
    {!fixed && items.length < max && <AddButton label="新增项目" onClick={() => onChange([...items, create()])} />}
  </div>;
}

function ZysMedia({ item, patch }: { item: { image: string; alt: string }; patch(update: { image?: string; alt?: string }): void }) {
  return <>
    <BufferedMediaField label="图片" value={item.image} alt={item.alt} onChange={(image, alt) => patch({ image, alt: alt ?? item.alt })} />
    <TextField label="图片 ALT" value={item.alt} onChange={(alt) => patch({ alt })} />
  </>;
}

const trMediaGroups = [["hero", "首屏视角"], ["detail", "机器部件"], ["work", "卷制样件"], ["industry", "行业应用"]] as const;
const pressGroups = [["hero", "整机视角"], ["detail", "机器部件"], ["work", "冲压样件"], ["industry", "行业应用"]] as const;
const pressCopyFields = [
  ["heading", "页面标题"], ["eyebrow", "系列标识"], ["intro", "首屏说明"],
  ["title", "SEO 标题"], ["description", "SEO 描述"], ["models", "选型标题"],
  ["engineering", "部件模块标题"], ["samples", "样件模块标题"],
  ["quote", "询价标题"], ["quoteIntro", "询价说明"],
] as const;

const jh21EditorSpecifications = JH21_SPEC.rows.map(row => ({
  model: jh21Name(row), fields: JH21_SPEC.headers.slice(2).map((label, i) => ({ label, value: row[i + 2] })),
}));
const jh25EditorSpecifications = Array.from({ length: JH25_SPEC.models.length * 2 }, (_, i) => ({
  model: jh25Name(JH25_SPEC, i), fields: jh25Variant(JH25_SPEC, i).map(row => ({ label: `${row.name} (${row.unit})`, value: row.value })),
}));

function VariantPressEditor<C extends JH21Content | JH25Content>({ content, label, specTitle, specifications, index, onIndex, onChange }: {
  content: C; label: string; specTitle: string; specifications: typeof jh21EditorSpecifications;
  index: boolean; onIndex(value: boolean): void; onChange(value: C): void;
}) {
  const [tab, setTab] = useState("copy");
  const tabs = [["copy", "页面文案与 SEO"], ["spec", "H / S 技术参数"], ...pressGroups, ["faq", "技术 FAQ"]];
  const copyFields = [...pressCopyFields.filter(([key]) => key !== "heading"), ["modelsIntro", "选型说明"], ["engineeringIntro", "部件说明"], ["samplesIntro", "样件说明"]] as const;
  return <div className="space-y-5" role="group" aria-label={label}>
    <div className="flex flex-wrap gap-2">{tabs.map(([key, label]) => <button type="button" key={key}
      aria-pressed={tab === key} onClick={() => setTab(key)}
      className={`rounded border px-3 py-2 text-xs ${tab === key ? "border-[#80C900] bg-[#EAF5DA]" : "bg-white"}`}>{label}</button>)}</div>
    {tab === "copy" && <Panel title={content.copy.heading} description="编辑英文页面文案与 SEO；产品名称、原网址和发布权限不变。">
      {copyFields.map(([key, label]) => <TextField key={key} label={label} value={content.copy[key]} multiline={key === "description" || key === "intro" || key.endsWith("Intro")}
        onChange={value => onChange({ ...content, copy: { ...content.copy, [key]: value } })} />)}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={index} onChange={e => onIndex(e.target.checked)} />允许搜索引擎索引</label>
    </Panel>}
    {tab === "spec" && <Panel title={specTitle} description="以下参数为随附 Excel 原值，只读。总览、对比和 CSV 共用这份数据。">
      {specifications.map(({model, fields}) => <details key={model} className="rounded border p-3">
        <summary className="cursor-pointer text-sm font-semibold">{model}</summary>
        <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 text-sm">
          {fields.map(({label, value}) => <div className="contents" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </details>)}
    </Panel>}
    {pressGroups.map(([group, label]) => tab === group && <Panel key={group} title={label} description="替换站内图片并编辑英文标题、ALT、图注和说明。整机、部件和样件保留指定位置及分组。">
      {group !== "hero" && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={content.show[group]}
        onChange={e => onChange({ ...content, show: { ...content.show, [group]: e.target.checked } })} />在前台显示此模块</label>}
      {content.media[group].map((item, i, items) => {
        const patch = (change: Partial<typeof item>) => onChange({ ...content, media: { ...content.media, [group]: items.map((entry, j) => i === j ? { ...entry, ...change } : entry) } });
        return <details key={i} className="rounded border p-3">
          <summary className="cursor-pointer text-sm">{i + 1}. {item.title}</summary>
          <div className="mt-3 space-y-3">
            {group === "industry" && <div className="flex gap-1">
              {([-1, 1] as const).map(direction => <button type="button" key={direction} aria-label={direction < 0 ? "上移图片" : "下移图片"}
                disabled={!items[i + direction]} className="rounded border p-1.5 disabled:opacity-30"
                onClick={() => { const next = [...items]; [next[i], next[i + direction]] = [next[i + direction], next[i]]; onChange({ ...content, media: { ...content.media, industry: next } }); }}>
                {direction < 0 ? <ArrowUp className="size-4" /> : <ArrowDown className="size-4" />}
              </button>)}
            </div>}
            <ZysMedia item={{ image: item.src, alt: item.alt }} patch={({ image, alt }) => patch({ ...(image !== undefined && { src: image }), ...(alt !== undefined && { alt }) })} />
            <TextField label="图片标题" value={item.title} onChange={title => patch({ title })} />
            <TextField label="图注" value={item.caption} onChange={caption => patch({ caption })} multiline />
            <TextField label="描述" value={item.body} onChange={body => patch({ body })} multiline />
          </div>
        </details>;
      })}
    </Panel>)}
    {tab === "faq" && <Panel title="技术 FAQ" description="首条默认展开。">
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={content.show.faq}
        onChange={e => onChange({ ...content, show: { ...content.show, faq: e.target.checked } })} />在前台显示 FAQ</label>
      {content.faq.map(([question, answer], i) => {
        const patch = (pair: [string, string]) => onChange({ ...content, faq: content.faq.map((item, n) => n === i ? pair : item) });
        return <div key={i} className="space-y-2 rounded border p-3"><TextField label={`问题 ${i + 1}`} value={question} onChange={value => patch([value, answer])} />
          <TextField label="答案" value={answer} multiline onChange={value => patch([question, value])} /></div>;
      })}
    </Panel>}
  </div>;
}

function PressEditor({ content, index, onIndex, onChange }: { content: PressContent; index: boolean; onIndex(value: boolean): void; onChange(value: PressContent): void }) {
  const [tab, setTab] = useState("copy");
  const [error, setError] = useState("");
  const tabs = [["copy", "页面文案与 SEO"], ["spec", "七款型号与规格"], ...pressGroups, ["faq", "技术 FAQ"]];
  return <div className="space-y-5" role="group" aria-label="J23 / J21 机械冲床内容管理">
    <div className="flex flex-wrap gap-2">{tabs.map(([key, label]) => <button type="button" key={key}
      aria-pressed={tab === key} onClick={() => setTab(key)}
      className={`rounded border px-3 py-2 text-xs ${tab === key ? "border-[#80C900] bg-[#EAF5DA]" : "bg-white"}`}>{label}</button>)}</div>
    {tab === "copy" && <Panel title="页面文案与 SEO" description="使用英文，保留产品网址及现有发布设置。">
      {pressCopyFields.map(([key, label]) => <TextField key={key} label={label} value={content.copy[key]} multiline={key === "description" || key === "intro" || key === "quoteIntro"}
        onChange={value => onChange({ ...content, copy: { ...content.copy, [key]: value } })} />)}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={index} onChange={e => onIndex(e.target.checked)} />允许搜索引擎索引</label>
    </Panel>}
    {tab === "spec" && <Panel title="七款型号与规格" description="型号、参数名、单位和顺序固定；更改前请核对原始技术表。筛选、对比和 CSV 共用这份数据。">
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
      {content.spec.models.map((name, i) => <details key={name} className="rounded border p-3">
        <summary className="cursor-pointer text-sm font-semibold">{name}</summary>
        <div className="mt-3 grid gap-3">{content.spec.rows.map((row, r) => {
          const value = row.values[i];
          const label = row.name + " (" + row.unit + ")";
          return value === "/" ? <Field key={row.name} label={label}><span>/</span></Field>
            : <BufferedTextField key={row.name} label={label} value={String(value)} onCommit={input => {
              const clean = input.trim();
              if (clean === String(value)) return;
              const rows = content.spec.rows.map((item, n) => n === r
                ? { ...item, values: item.values.map((current, j) => j === i ? Number(clean) : current) } : item);
              const parsed = pressSchema.safeParse({ ...content, spec: { ...content.spec, rows } });
              if (!parsed.success || !/^\d+(\.\d+)?$/.test(clean)) { setError("请输入有效的正数。原值未修改。"); return; }
              setError(""); onChange(parsed.data);
            }} />;
        })}</div>
      </details>)}
      {content.spec.notes.map((value, i) => <TextField key={i} label={`规格注释 ${i + 1}`} value={value} multiline
        onChange={note => onChange({ ...content, spec: { ...content.spec, notes: content.spec.notes.map((item, n) => i === n ? note : item) } })} />)}
    </Panel>}
    {pressGroups.map(([group, label]) => tab === group && <Panel key={group} title={label} description="可用站内媒体库替换图片，编辑英文 ALT、标题和说明，并调整显示顺序。">
      {group !== "hero" && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={content.show[group]}
        onChange={e => onChange({ ...content, show: { ...content.show, [group]: e.target.checked } })} />在前台显示此模块</label>}
      {content.media[group].map((item, i, items) => {
        const save = (next: typeof items) => onChange({ ...content, media: { ...content.media, [group]: next } });
        const patch = (change: Partial<typeof item>) => save(items.map((current, j) => i === j ? { ...current, ...change } : current));
        return <details key={i} className="rounded border p-3">
          <summary className="cursor-pointer text-sm">{i + 1}. {item.title}</summary>
          <div className="mt-3 space-y-3">
            <div className="flex gap-1">
              {([-1, 1] as const).map(direction => <button type="button" key={direction} aria-label={direction < 0 ? "上移图片" : "下移图片"}
                disabled={!items[i + direction]} className="rounded border p-1.5 disabled:opacity-30"
                onClick={() => { const next = [...items]; [next[i], next[i + direction]] = [next[i + direction], next[i]]; save(next); }}>
                {direction < 0 ? <ArrowUp className="size-4" /> : <ArrowDown className="size-4" />}
              </button>)}
            </div>
            <ZysMedia item={{ image: item.src, alt: item.alt }} patch={({ image, alt }) => patch({ ...(image !== undefined && { src: image }), ...(alt !== undefined && { alt }) })} />
            <TextField label="图片标题" value={item.title} onChange={title => patch({ title })} />
            <TextField label="图注" value={item.caption} onChange={caption => patch({ caption })} multiline />
            <TextField label="描述" value={item.body} onChange={body => patch({ body })} multiline />
            {"eyebrow" in item && <><TextField label="部件分类" value={item.eyebrow} onChange={eyebrow => patch({ eyebrow })} />
              <TextField label="部件说明正文" value={item.summary} multiline onChange={summary => patch({ summary })} /></>}
            {"category" in item && <Field label="样件分类"><select aria-label="样件分类" className={inputClass} value={item.category} onChange={e => patch({ category: Number(e.target.value) })}>
              {["Clips & brackets", "Sleeves & rings", "Formed parts"].map((name, j) => <option key={name} value={j}>{name}</option>)}
            </select></Field>}
          </div>
        </details>;
      })}
    </Panel>)}
    {tab === "faq" && <Panel title="技术 FAQ" description="首条默认展开。">
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={content.show.faq}
        onChange={e => onChange({ ...content, show: { ...content.show, faq: e.target.checked } })} />在前台显示 FAQ</label>
      {content.faq.map(([question, answer], i) => {
        const patch = (pair: [string, string]) => onChange({ ...content, faq: content.faq.map((item, n) => i === n ? pair : item) });
        return <div key={i} className="space-y-2 rounded border p-3"><TextField label={`问题 ${i + 1}`} value={question} onChange={value => patch([value, answer])} />
          <TextField label="答案" value={answer} multiline onChange={value => patch([question, value])} /></div>;
      })}
    </Panel>}
  </div>;
}

function W12Editor({ content, index, onIndex, onChange }: { content: W12Content; index: boolean; onIndex(value: boolean): void; onChange(value: W12Content): void }) {
  const [tab, setTab] = useState("copy");
  const [error, setError] = useState("");
  const tabs = [["copy", "首屏与 SEO"], ["spec", "型号参数"], ["supports", "Plate Support Systems"], ...trMediaGroups, ["faq", "技术 FAQ"]];
  return <div className="space-y-5" role="group" aria-label="W12 四辊卷板机内容管理">
    <div className="flex flex-wrap gap-2">{tabs.map(([key, label]) => <button type="button" key={key}
      aria-pressed={tab === key} onClick={() => setTab(key)}
      className={`rounded border px-3 py-2 text-xs ${tab === key ? "border-[#80C900] bg-[#EAF5DA]" : "bg-white"}`}>{label}</button>)}</div>
    {tab === "copy" && <Panel title="首屏与 SEO" description="保留产品网址和站点发布设置。">
      {([["heading", "页面标题"], ["eyebrow", "系列标识"], ["intro", "首屏说明"], ["title", "SEO 标题"], ["description", "SEO 描述"]] as const).map(([key, label]) =>
        <TextField key={key} label={label} value={content.copy[key]} multiline={key === "description" || key === "intro" || key.endsWith("Intro")}
          onChange={(value) => onChange({ ...content, copy: { ...content.copy, [key]: value } })} />)}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={index} onChange={e => onIndex(e.target.checked)} />允许搜索引擎索引</label>
    </Panel>}
    {tab === "spec" && <Panel title="29 款 W12 规格" description="型号及顺序固定；同一份数据用于选型、对比和 CSV。">
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
      {content.spec.map((m, i) => <details key={m.id} className="rounded border p-3"><summary className="cursor-pointer text-sm font-semibold">{m.model}</summary>
        <div className="mt-3 grid gap-3">{w12Columns.slice(1).map(([key, label]) =>
          <BufferedTextField key={key} label={label} value={String(m[key])} onCommit={(value) => {
            const spec = content.spec.map((item, n) => n === i ? { ...item, [key]: typeof m[key] === "number" ? Number(value) : value.trim() } : item);
            const next = w12Schema.safeParse({ ...content, spec });
            if (next.success) { setError(""); onChange(next.data); }
            else setError("数值或格式不符合原始技术参数表，修改未保存。");
          }} />)}</div>
      </details>)}
    </Panel>}
    {tab === "supports" && <W12SupportsEditor content={content} onChange={onChange} />}
    {trMediaGroups.map(([group, label]) => tab === group && <Panel key={group} title={label} description="显示顺序沿用 W12 原型。">
      {content.media[group].map((item, i) => {
        const patch = (changes: Partial<{ src: string; title: string; alt: string; body: string; caption: string; heading: string; category: number }>) =>
          onChange({ ...content, media: { ...content.media, [group]: content.media[group].map((m, n) => n === i ? { ...m, ...changes } : m) } });
        return <details key={i} className="rounded border p-3"><summary className="cursor-pointer text-sm">{i + 1}. {item.title}</summary>
          <div className="mt-3 space-y-3">
            <ZysMedia item={{ image: item.src, alt: item.alt }} patch={({ image, alt }) => patch({ ...(image !== undefined && { src: image }), ...(alt !== undefined && { alt }) })} />
            <p className="text-xs text-neutral-600">{item.filename}</p>
            <TextField label="图片标题" value={item.title} onChange={title => patch({ title })} />
            {item.category !== undefined && <Field label="样件分类"><select className={inputClass} value={item.category} onChange={e => patch({ category: Number(e.target.value) })}>{["Shells", "Sleeves", "Perforated", "Seams"].map((label, index) => <option key={label} value={index + 1}>{label}</option>)}</select></Field>}
            {item.heading !== undefined && <TextField label="部件说明标题" value={item.heading} onChange={heading => patch({ heading })} />}
            {item.caption !== undefined && <TextField label="图注" value={item.caption} multiline onChange={caption => patch({ caption })} />}
            {item.body !== undefined && <TextField label="描述" value={item.body} multiline onChange={body => patch({ body })} />}
          </div>
        </details>;
      })}
    </Panel>)}
    {tab === "faq" && <Panel title="技术 FAQ" description="首条默认展开。">
      {content.faq.map(([question, answer], i) => {
        const patch = (pair: [string, string]) => onChange({ ...content, faq: content.faq.map((item, n) => n === i ? pair : item) });
        return <div key={i} className="space-y-2 rounded border p-3"><TextField label={`问题 ${i + 1}`} value={question} onChange={value => patch([value, answer])} />
          <TextField label="答案" value={answer} multiline onChange={value => patch([question, value])} /></div>;
      })}
    </Panel>}
  </div>;
}

function W12SupportsEditor({ content, onChange }: { content: W12Content; onChange(value: W12Content): void }) {
  const items = [...content.media.support].sort((a, b) => a.order - b.order);
  function save(next: W12Support[]) {
    onChange({ ...content, media: { ...content.media, support: next.map((item, index) => ({ ...item, order: (index + 1) * 10 })) } });
  }
  return <Panel title="Plate Support Systems" description="本模块固定在样件与行业应用之间。没有可见项目时，模块和导航同时隐藏。">
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={content.supports.enabled}
      onChange={e => onChange({ ...content, supports: { ...content.supports, enabled: e.target.checked } })} />显示托料模块</label>
    <TextField label="模块标题" value={content.supports.title} onChange={title => onChange({ ...content, supports: { ...content.supports, title } })} />
    <TextField label="模块简介" multiline value={content.supports.intro} onChange={intro => onChange({ ...content, supports: { ...content.supports, intro } })} />
    {items.map((item, i) => {
      const patch = (changes: Partial<W12Support>) => save(items.map(m => m.id === item.id ? { ...m, ...changes } : m));
      return <article key={item.id} className="space-y-3 rounded border p-3" data-support-editor={item.id}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold">{i + 1}. {item.title || "新托料项目"}</span>
          <ListActions allowEmpty index={i} count={items.length} onMove={direction => save(move(items, i, direction))} onDelete={() => save(items.filter(m => m.id !== item.id))} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={item.enabled} disabled={!item.enabled && !(item.src && item.title.trim() && item.alt.trim())}
            onChange={e => patch({ enabled: e.target.checked })} />显示此项
        </label>
        <TextField label="托料项目标题" value={item.title} onChange={title => patch({ title, ...(!title.trim() && { enabled: false }) })} />
        <ZysMedia item={{ image: item.src, alt: item.alt }} patch={({ image, alt }) => patch({
          ...(image !== undefined && { src: image, filename: image.split("/").at(-1) ?? "" }),
          ...(alt !== undefined && { alt }),
          ...((image === "" || alt === "") && { enabled: false }),
        })} />
        <div className="grid grid-cols-2 gap-2">
          {(["width", "height"] as const).map(key => <BufferedTextField key={key} label={key === "width" ? "图宽 (px)" : "图高 (px)"} value={String(item[key])}
            onCommit={value => { const width = Number(value); if (Number.isInteger(width) && width > 0) patch({ [key]: width }); }} />)}
        </div>
        <TextField label="图下说明" value={item.caption} multiline onChange={caption => patch({ caption })} />
        <TextField label="展开说明" value={item.body} multiline onChange={body => patch({ body })} />
      </article>;
    })}
    {items.length < 24 && <AddButton label="新增托料项目" onClick={() => save([...items, {
      id: makeId("support"), order: 0, src: "", filename: "", enabled: false,
      title: "", width: 2048, height: 2048, alt: "", caption: "", body: "",
    }])} />}
  </Panel>;
}

function AutoRollEditor({ content, index, onIndex, onChange }: { content: AutoRollContent; index: boolean; onIndex(value: boolean): void; onChange(value: AutoRollContent): void }) {
  const [tab, setTab] = useState("copy");
  const [error, setError] = useState("");
  const tabs = [["copy", "首屏与 SEO"], ["spec", "型号参数"], ...trMediaGroups, ["faq", "技术 FAQ"]];
  return <div className="space-y-5" role="group" aria-label="全自动三辊卷板机内容管理">
    <div className="flex flex-wrap gap-2">{tabs.map(([key, label]) => <button type="button" key={key}
      aria-pressed={tab === key} onClick={() => setTab(key)}
      className={`rounded border px-3 py-2 text-xs ${tab === key ? "border-[#80C900] bg-[#EAF5DA]" : "bg-white"}`}>{label}</button>)}</div>
    {tab === "copy" && <Panel title="首屏与 SEO" description="保留产品网址和站点发布设置。">
      {([["heading", "页面标题"], ["eyebrow", "系列标识"], ["intro", "首屏说明"], ["title", "SEO 标题"], ["description", "SEO 描述"],
        ["modelsTitle", "选型标题"], ["modelsIntro", "选型说明"], ["engineeringTitle", "部件标题"],
        ["samplesTitle", "样件标题"], ["samplesIntro", "样件说明"], ["faqTitle", "FAQ 标题"],
        ["quoteTitle", "询价标题"], ["quoteIntro", "询价说明"]] as const).map(([key, label]) =>
        <TextField key={key} label={label} value={content.copy[key]} multiline={key === "description" || key === "intro" || key.endsWith("Intro")}
          onChange={(value) => onChange({ ...content, copy: { ...content.copy, [key]: value } })} />)}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={index} onChange={e => onIndex(e.target.checked)} />允许搜索引擎索引</label>
    </Panel>}
    {tab === "spec" && <Panel title="21 款空心辊与实心辊规格" description="型号及顺序固定；同一份数据用于选型、对比和 CSV。">
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
      {content.spec.map((m, i) => <details key={m.id} className="rounded border p-3"><summary className="cursor-pointer text-sm font-semibold">{m.model}</summary>
        <div className="mt-3 grid gap-3">{autoRollColumns.slice(1).map(([key, label]) =>
          <BufferedTextField key={key} label={label} value={String(m[key])} onCommit={(value) => {
            const spec = content.spec.map((item, n) => n === i ? { ...item, [key]: typeof m[key] === "number" ? Number(value) : value.trim() } : item);
            const next = autoRollSchema.safeParse({ ...content, spec });
            if (next.success) { setError(""); onChange(next.data); }
            else setError("数值或格式不符合原始技术参数表，修改未保存。");
          }} />)}</div>
      </details>)}
    </Panel>}
    {trMediaGroups.map(([group, label]) => tab === group && <Panel key={group} title={label} description="显示顺序沿用 全自动三辊原型。">
      {content.media[group].map((item, i) => {
        const patch = (changes: Partial<{ src: string; title: string; alt: string; body: string; caption: string; heading: string; category: number }>) =>
          onChange({ ...content, media: { ...content.media, [group]: content.media[group].map((m, n) => n === i ? { ...m, ...changes } : m) } });
        return <details key={i} className="rounded border p-3"><summary className="cursor-pointer text-sm">{i + 1}. {item.title}</summary>
          <div className="mt-3 space-y-3">
            <ZysMedia item={{ image: item.src, alt: item.alt }} patch={({ image, alt }) => patch({ ...(image !== undefined && { src: image }), ...(alt !== undefined && { alt }) })} />
            <p className="text-xs text-neutral-600">{item.filename}</p>
            <TextField label="图片标题" value={item.title} onChange={title => patch({ title })} />
            {item.category !== undefined && <Field label="样件分类"><select className={inputClass} value={item.category} onChange={e => patch({ category: Number(e.target.value) })}>{["Shells", "Sleeves", "Perforated", "Seams"].map((label, index) => <option key={label} value={index + 1}>{label}</option>)}</select></Field>}
            {item.heading !== undefined && <TextField label="部件说明标题" value={item.heading} onChange={heading => patch({ heading })} />}
            {item.caption !== undefined && <TextField label="图注" value={item.caption} multiline onChange={caption => patch({ caption })} />}
            {item.body !== undefined && <TextField label="描述" value={item.body} multiline onChange={body => patch({ body })} />}
          </div>
        </details>;
      })}
    </Panel>)}
    {tab === "faq" && <Panel title="技术 FAQ" description="首条默认展开。">
      {content.faq.map(([question, answer], i) => {
        const patch = (pair: [string, string]) => onChange({ ...content, faq: content.faq.map((item, n) => n === i ? pair : item) });
        return <div key={i} className="space-y-2 rounded border p-3"><TextField label={`问题 ${i + 1}`} value={question} onChange={value => patch([value, answer])} />
          <TextField label="答案" value={answer} multiline onChange={value => patch([question, value])} /></div>;
      })}
    </Panel>}
  </div>;
}

function W11bEditor({ content, index, onIndex, onChange }: { content: W11bContent; index: boolean; onIndex(value: boolean): void; onChange(value: W11bContent): void }) {
  const [tab, setTab] = useState("copy");
  const [error, setError] = useState("");
  const tabs = [["copy", "首屏与 SEO"], ["spec", "型号参数"], ...trMediaGroups, ["faq", "技术 FAQ"]];
  return <div className="space-y-5" role="group" aria-label="W11B 半自动三辊卷板机内容管理">
    <div className="flex flex-wrap gap-2">{tabs.map(([key, label]) => <button type="button" key={key}
      aria-pressed={tab === key} onClick={() => setTab(key)}
      className={`rounded border px-3 py-2 text-xs ${tab === key ? "border-[#80C900] bg-[#EAF5DA]" : "bg-white"}`}>{label}</button>)}</div>
    {tab === "copy" && <Panel title="首屏与 SEO" description="保留产品网址和站点发布设置。">
      {([["heading", "页面标题"], ["eyebrow", "系列标识"], ["intro", "首屏说明"], ["title", "SEO 标题"], ["description", "SEO 描述"]] as const).map(([key, label]) =>
        <TextField key={key} label={label} value={content.copy[key]} multiline={key === "description" || key === "intro"}
          onChange={(value) => onChange({ ...content, copy: { ...content.copy, [key]: value } })} />)}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={index} onChange={e => onIndex(e.target.checked)} />允许搜索引擎索引</label>
    </Panel>}
    {tab === "spec" && <Panel title="十款 W11B 型号规格" description="型号及顺序固定；同一份数据用于选型、对比和 CSV。">
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
      {content.spec.map((m, i) => <details key={m.id} className="rounded border p-3"><summary className="cursor-pointer text-sm font-semibold">W11B {m.model}</summary>
        <div className="mt-3 grid gap-3">{w11bColumns.slice(1).map(([key, label]) =>
          <BufferedTextField key={key} label={label} value={String(m[key])} onCommit={(value) => {
            const spec = content.spec.map((item, n) => n === i ? { ...item, [key]: typeof m[key] === "number" ? Number(value) : value.trim() } : item);
            const next = w11bSchema.safeParse({ ...content, spec });
            if (next.success) { setError(""); onChange(next.data); }
            else setError("数值或格式不符合 W11B 技术参数表，修改未保存。");
          }} />)}</div>
      </details>)}
    </Panel>}
    {trMediaGroups.map(([group, label]) => tab === group && <Panel key={group} title={label} description="显示顺序沿用 W11B 原型。">
      {content.media[group].map((item, i) => {
        const patch = (changes: Partial<{ src: string; title: string; alt: string; body: string; caption: string; heading: string }>) =>
          onChange({ ...content, media: { ...content.media, [group]: content.media[group].map((m, n) => n === i ? { ...m, ...changes } : m) } });
        return <details key={i} className="rounded border p-3"><summary className="cursor-pointer text-sm">{i + 1}. {item.title}</summary>
          <div className="mt-3 space-y-3">
            <ZysMedia item={{ image: item.src, alt: item.alt }} patch={({ image, alt }) => patch({ ...(image !== undefined && { src: image }), ...(alt !== undefined && { alt }) })} />
            <TextField label="图片标题" value={item.title} onChange={title => patch({ title })} />
            {item.heading !== undefined && <TextField label="部件说明标题" value={item.heading} onChange={heading => patch({ heading })} />}
            {item.caption !== undefined && <TextField label="图注" value={item.caption} multiline onChange={caption => patch({ caption })} />}
            {item.body !== undefined && <TextField label="描述" value={item.body} multiline onChange={body => patch({ body })} />}
          </div>
        </details>;
      })}
    </Panel>)}
    {tab === "faq" && <Panel title="技术 FAQ" description="首条默认展开。">
      {content.faq.map(([question, answer], i) => {
        const patch = (pair: [string, string]) => onChange({ ...content, faq: content.faq.map((item, n) => n === i ? pair : item) });
        return <div key={i} className="space-y-2 rounded border p-3"><TextField label={`问题 ${i + 1}`} value={question} onChange={value => patch([value, answer])} />
          <TextField label="答案" value={answer} multiline onChange={value => patch([question, value])} /></div>;
      })}
    </Panel>}
  </div>;
}
const trModelRanges = [["thicknessMm", "板厚 (mm)"], ["diameterMm", "筒体直径 (mm)"],
  ["axialLengthMm", "轴长 (mm)"], ["hydraulicMPa", "液压范围 (MPa)"]] as const;

function TrEditor({ content, index, onIndex, onChange }: { content: TrContent; index: boolean; onIndex(value: boolean): void; onChange(value: TrContent): void }) {
  const [tab, setTab] = useState("copy");
  const [error, setError] = useState("");
  const commitModels = (i: number, patch: Partial<TrModel>) => {
    const next = { ...content, spec: content.spec.map((item, n) => i === n ? { ...item, ...patch } : item) };
    if (!trContentSchema.safeParse(next).success) {
      setError("请核对数值、区间顺序和型号对应的最大轴长。无效数据未保存。");
      return;
    }
    setError("");
    onChange(next);
  };
  const tabs = [["copy", "首屏与 SEO"], ["spec", "型号参数"], ...trMediaGroups, ["faq", "技术 FAQ"]];
  return <div className="space-y-5" role="group" aria-label="TR 两辊卷板机内容管理">
    <div className="flex flex-wrap gap-2">{tabs.map(([key, label]) => <button type="button" key={key}
      aria-pressed={tab === key} onClick={() => setTab(key)}
      className={`rounded border px-3 py-2 text-xs ${tab === key ? "border-[#80C900] bg-[#EAF5DA]" : "bg-white"}`}>{label}</button>)}</div>
    {tab === "copy" && <Panel title="首屏与 SEO" description="沿用当前产品网址、发布状态及网站公共页头和页脚。">
      {([["heading", "页面标题"], ["eyebrow", "系列标识"], ["intro", "首屏说明"], ["title", "SEO 标题"], ["description", "SEO 描述"]] as const).map(([key, label]) =>
        <TextField key={key} label={label} value={content.copy[key]} multiline={key === "description" || key === "intro"}
          onChange={(value) => onChange({ ...content, copy: { ...content.copy, [key]: value } })} />)}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={index} onChange={e => onIndex(e.target.checked)} />允许搜索引擎索引</label>
    </Panel>}
    {tab === "spec" && <Panel title="八档产品规格" description="保留原有型号、轻重型顺序及缺失安装资料。额定功率与电机总功率为独立字段。">
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
      {content.spec.map((item, i) => <details key={item.id} className="rounded border p-3">
        <summary className="cursor-pointer text-sm font-semibold">{item.model} · {item.duty}</summary>
        <div className="mt-3 grid gap-3">
          {trModelRanges.map(([key, label]) => <BufferedTextField key={key} label={label + "：最小值，最大值"} value={item[key].join(", ")}
            onCommit={value => commitModels(i, { [key]: value.split(/[,，]/).map(Number) })} />)}
          <BufferedTextField label="额定功率 (kW)" value={String(item.ratedKW)} onCommit={value => commitModels(i, { ratedKW: Number(value) })} />
          {item.installation ? (() => {
            const install = item.installation;
            return <>
              {([["controlVoltageLabelV", "控制电压 (V)"], ["totalMotorKW", "电机总功率 (kW)"], ["approxTonnes", "约重 (t)"]] as const).map(([key, label]) =>
                <BufferedTextField key={key} label={label} value={String(install[key])} onCommit={value => commitModels(i, { installation: { ...install, [key]: Number(value) } })} />)}
              <BufferedTextField label="标准控制方式" value={install.mode} onCommit={mode => commitModels(i, { installation: { ...install, mode } })} />
              <BufferedTextField label="外形尺寸（原表未注明单位）" value={install.overall.join(", ")} onCommit={value => {
                const [a,b,c,...extra] = value.split(/[,，]/).map(Number);
                commitModels(i, { installation: { ...install, overall: extra.length ? [NaN,NaN,NaN] : [a,b,c] } });
              }} />
            </>;
          })() : <p className="text-xs">原表未列出安装数据</p>}
        </div>
      </details>)}
    </Panel>}
    {trMediaGroups.map(([group, label]) => tab === group && <Panel key={group} title={label} description="按 V3 交付顺序显示。支持站内媒体库图片和英文替换文本。">
      {content.media[group].map((item, i) => {
        type MediaPatch = Partial<{ src: string; title: string; alt: string; body: string; caption: string; heading: string; category: number }>;
        const patch = (changes: MediaPatch) => onChange({ ...content, media: { ...content.media, [group]: content.media[group].map((m, n) => n === i ? { ...m, ...changes } : m) } });
        return <details key={i} className="rounded border p-3"><summary className="cursor-pointer text-sm">{i + 1}. {item.title}</summary>
          <div className="mt-3 space-y-3">
            <ZysMedia item={{ image: item.src, alt: item.alt }} patch={({ image, alt }) => patch({ ...(image !== undefined && { src: image }), ...(alt !== undefined && { alt }) })} />
            <TextField label="图片标题" value={item.title} onChange={title => patch({ title })} />
            {item.heading !== undefined && <TextField label="部件说明标题" value={item.heading} onChange={heading => patch({ heading })} />}
            {item.caption !== undefined && <TextField label="图注" value={item.caption} multiline onChange={caption => patch({ caption })} />}
            {item.body !== undefined && <TextField label="描述" value={item.body} multiline onChange={body => patch({ body })} />}
          </div>
        </details>;
      })}
    </Panel>)}
    {tab === "faq" && <Panel title="技术 FAQ" description="首条默认展开。">
      {content.faq.map(([question, answer], i) => {
        const patch = (pair: [string, string]) => onChange({ ...content, faq: content.faq.map((item, n) => n === i ? pair : item) });
        return <div key={i} className="space-y-2 rounded border p-3"><TextField label={`问题 ${i + 1}`} value={question} onChange={value => patch([value, answer])} />
          <TextField label="答案" value={answer} multiline onChange={value => patch([question, value])} /></div>;
      })}
    </Panel>}
  </div>;
}

type CommonLaserContent = Omit<ZysContent, "models" | "specs" | "power">;

function ZysEditor({ content, onChange: patch, technical, architecture, zyst = false, zyt = false }: {
  content: CommonLaserContent;
  onChange(value: Partial<CommonLaserContent>): void;
  technical: ReactNode;
  architecture?: ReactNode;
  zyst?: boolean;
  zyt?: boolean;
}) {
  const [tab, setTab] = useState<ZysEditorTab>("hero");
  const family = zyt ? "ZYT" : zyst ? "ZYST" : "ZYS";
  const blank = { title: "", image: "", alt: "" };
  const section = ZYS_SECTIONS.find((key) => key === tab);
  return <div className="space-y-4" aria-label={`${family} Series 后台管理`}>
    <div className="flex flex-wrap gap-2" role="group" aria-label={`${family} 页面模块`}>
      {zysTabs.map(([key, label]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={`rounded border px-3 py-2 text-xs ${tab === key ? "border-[#80C900] bg-[#EAF5DA]" : "bg-white"}`}>{label}</button>)}
    </div>
    {section && <HeadingFields section={content.copy[section]} onChange={(update) => patch({ copy: { ...content.copy, [section]: { ...content.copy[section], ...update } } })} />}
    {tab === "hero" && <Panel title={`${family} 系列首屏`} description="更改两张整机视角及页面上显示的系列名称。">
      <TextField label="系列名称" value={content.series} onChange={(series) => patch({ series })} />
      <TextField label="产品名称" value={content.name} onChange={(name) => patch({ name })} />
      {content.views.map((item, index) => {
        const update = (value: Partial<typeof item>) => patch({ views: content.views.map((entry, i) => i === index ? { ...entry, ...value } : entry) });
        return <article key={index} className="space-y-2 rounded border p-3"><TextField label={`视角 ${index + 1} 名称`} value={item.title} onChange={(title) => update({ title })} /><ZysMedia item={item} patch={update} /></article>;
      })}
    </Panel>}
    {tab === "product-details" && architecture}
    {tab === "product-details" && <ZysEditableList fixed={zyt} items={content.parts} onChange={(parts) => patch({ parts })} max={20} create={() => ({ ...blank, description: "", check: "", callout: "" as const })} render={(item, update) => <>
      <TextField label="部件名称" value={item.title} onChange={(title) => update({ title })} />
      <TextField label="技术说明" value={item.description} onChange={(description) => update({ description })} multiline />
      <TextField label="采购核对内容" value={item.check} onChange={(check) => update({ check })} multiline />
      {!zyst && !zyt && <Field label="整机引线位置"><select className={inputClass} value={item.callout} onChange={(e) => {
        const position = (["", "gantry", "head", "guides", "bed"] as const).find((value) => value === e.target.value);
        if (position !== undefined) update({ callout: position });
      }}>
        <option value="">部件列表</option><option value="gantry">左上 · 横梁</option><option value="head">右上 · 切割头</option><option value="guides">左下 · 导轨传动</option><option value="bed">右下 · 床身</option>
      </select></Field>}
      <ZysMedia item={item} patch={update} />
    </>} />}
    {tab === "technical-specifications" && <>
      {technical}
      <BufferedTextField label="技术参数 PDF 地址" value={content.dataSheet} onCommit={(dataSheet) => patch({ dataSheet })} />
    </>}
    {tab === "test-cut" && <>
      <ZysEditableList items={content.samples} onChange={(samples) => patch({ samples })} max={64} create={() => ({ ...blank, id: makeId("sample"), description: "", category: "", featured: false })} render={(item, update) => <>
        <TextField label="样件名称" value={item.title} onChange={(title) => update({ title })} />
        <BufferedTextField label="样件编号" value={item.id} onCommit={(id) => { if (id && !content.samples.some((other) => other !== item && other.id === id)) update({ id }); }} />
        {zyst ? <Field label="分类"><select value={item.category} className={inputClass} onChange={(e) => update({ category: e.target.value })}><option value="">请选择</option>{["Sheet parts", "Round tube", "Square tube", "Assemblies"].map((category) => <option key={category}>{category}</option>)}</select></Field>
          : <TextField label="分类" value={item.category} onChange={(category) => update({ category })} />}
        <TextField label="试切检查说明" value={item.description} onChange={(description) => update({ description })} multiline />
        <label className="block text-sm"><input type="checkbox" checked={item.featured} onChange={(e) => update({ featured: e.target.checked })} /> 首页样件分组</label>
        <ZysMedia item={item} patch={update} />
      </>} />
      <Panel title="材料与切边" description="编辑试切时的材料与切边检查说明。">
        <ZysEditableList items={content.materials} onChange={(materials) => patch({ materials })} max={24} create={() => ({ title: "", answer: "" })} render={(item, update) => <>
          <TextField label="材料名称" value={item.title} onChange={(title) => update({ title })} />
          <TextField label="材料检查说明" value={item.answer} onChange={(answer) => update({ answer })} multiline />
        </>} />
      </Panel>
    </>}
    {tab === "optional-configurations" && <ZysEditableList items={content.options} onChange={(options) => patch({ options })} max={45} create={() => ({ ...blank, brand: "", kind: "laser" as const })} render={(item, update) => <>
      <Field label="配置类别"><select className={inputClass} value={item.kind} onChange={(e) => update({ kind: e.target.value === "head" ? "head" : "laser" })}><option value="laser">激光器</option><option value="head">切割头</option></select></Field>
      <TextField label="品牌" value={item.brand} onChange={(brand) => update({ brand })} />
      <TextField label="配置型号" value={item.title} onChange={(title) => update({ title })} />
      <ZysMedia item={item} patch={update} />
      {(zyst || zyt) && <details><summary className="cursor-pointer text-sm">配置第二视角</summary><ZysMedia item={item.alternate ?? blank} patch={(value) => update({ alternate: { image: "", alt: "", ...item.alternate, ...value } })} /></details>}
    </>} />}
    {tab === "industry-applications" && <ZysEditableList<CommonLaserContent["industries"][number]> items={content.industries} onChange={(industries) => patch({ industries })} max={24} create={() => ({ ...blank, description: "", typical: "", mobileImage: "" })} render={(item, update) => <>
      <TextField label="行业名称" value={item.title} onChange={(title) => update({ title })} />
      <TextField label="场景说明" value={item.description} onChange={(description) => update({ description })} multiline />
      <TextField label={zyt ? "典型管件" : zyst ? "典型板件" : "典型工件"} value={item.typical} onChange={(typical) => update({ typical })} />
      {(zyst || zyt) && <>
        <TextField label={zyt ? "加工方式" : "典型管件"} value={item.tubeParts ?? ""} onChange={(tubeParts) => update({ tubeParts })} />
        <TextField label="行业切换短标题" value={item.tab ?? ""} onChange={(tab) => update({ tab })} />
      </>}
      <ZysMedia item={item} patch={update} />
      <BufferedMediaField label="手机端图片" value={item.mobileImage} alt={item.alt} onChange={(mobileImage) => update({ mobileImage })} />
    </>} />}
    {tab === "faq" && <ZysEditableList items={content.faq} onChange={(faq) => patch({ faq })} max={24} create={() => ({ title: "", answer: "", label: "", href: "" })} render={(item, update) => <>
      <TextField label="问题" value={item.title} onChange={(title) => update({ title })} />
      <TextField label="答案" value={item.answer} onChange={(answer) => update({ answer })} multiline />
      <TextField label="链接文字" value={item.label} onChange={(label) => update({ label })} />
      <BufferedTextField label="链接地址" value={item.href} onCommit={(href) => update({ href })} />
    </>} />}
    {tab === "seo" && <Panel title="SEO 设置" description="分享图片使用首屏第一视角。Canonical 使用现有产品网址。">
      <TextField label="网页标题" value={content.seo.title} onChange={(title) => patch({ seo: { ...content.seo, title } })} />
      <TextField label="网页描述" value={content.seo.description} onChange={(description) => patch({ seo: { ...content.seo, description } })} multiline />
      <label className="block text-sm"><input type="checkbox" checked={content.seo.robotsIndex} onChange={(e) => patch({ seo: { ...content.seo, robotsIndex: e.target.checked } })} /> 允许搜索引擎收录</label>
    </Panel>}
  </div>;
}

const zytRanges = [["roundDiameterMm", "圆管外径 (mm)"], ["squareSideMm", "方管边长 (mm)"], ["yTravelMm", "Y 轴行程 (mm)"]] as const;
const zytBounds = [["xTravelMm", "X 轴行程 (mm)"], ["zTravelMm", "Z 轴行程 (mm)"], ["slewingAccuracyMmPerM", "回转精度 (mm/m)"], ["repeatPositioningAccuracyMmPerM", "重复定位精度 (mm/m)"]] as const;

function ZytModelEditor({ content, update }: { content: ZytContent; update(changes: Partial<ZytContent>): void }) {
  const patch = (id: ZytModel["id"], changes: Partial<ZytModel>) => {
    const models = content.models.map((item) => item.id === id ? { ...item, ...changes } : item);
    if (zytContentSchema.safeParse({ ...content, models }).success) update({ models });
  };
  return <Panel title="四款 ZYT 技术参数" description="使用逗号分隔范围端点或可选行程。更新参数后可替换配套 PDF。">
    {content.models.map((item) => <article key={item.id} className="space-y-2 rounded border p-3">
      <strong>{item.id}</strong>
      {zytRanges.map(([key, label]) => <BufferedTextField key={key} label={label} value={item[key].join(", ")} onCommit={(value) => patch(item.id, { [key]: value.split(",").map(Number) })} />)}
      {zytBounds.map(([key, label]) => <div className="grid grid-cols-[5rem_1fr] gap-2" key={key}>
        <Field label="比较符"><select className={inputClass} value={item[key].op} onChange={(e) => patch(item.id, { [key]: { ...item[key], op: e.target.value } })}><option>≤</option><option>≥</option></select></Field>
        <BufferedTextField label={label} value={String(item[key].value)} onCommit={(value) => patch(item.id, { [key]: { ...item[key], value: Number(value) } })} />
      </div>)}
      <BufferedTextField label="最大快速移动速度 (m/min)" value={String(item.maxRapidTraverseMPerMin)} onCommit={(value) => patch(item.id, { maxRapidTraverseMPerMin: Number(value) })} />
      <BufferedTextField label="最大空载转速 (r/min)" value={String(item.maxNoLoadRotationRPerMin)} onCommit={(value) => patch(item.id, { maxNoLoadRotationRPerMin: Number(value) })} />
    </article>)}
  </Panel>;
}

function ZysModelEditor({ content, patch }: { content: ZysContent; patch(value: Partial<ZysContent>): void }) {
  return <Panel title="四款型号及共享规格" description="四个正式型号与现有产品关联一致。修改参数会同步至选型、网页对比和询价。更新技术参数后可替换配套 PDF。">
      {content.models.map((item) => <article key={item.id} className="space-y-2 rounded border p-3">
        <strong>{item.id}</strong>
        {([["length", "工作长度 (mm)"], ["width", "工作宽度 (mm)"]] as const).map(([key, label]) => <BufferedTextField key={key} label={label} value={String(item[key])} onCommit={(value) => {
          const number = Number(value);
          if (Number.isFinite(number) && number > 0) patch({ models: content.models.map((entry) => entry.id === item.id ? { ...entry, [key]: number } : entry) });
        }} />)}
        <details className="border-t pt-2">
          <summary className="cursor-pointer text-sm">独立型号图片</summary>
          {[0, 1].map((viewIndex) => {
            const views = item.views ?? content.views.map(({ title }) => ({ title, image: "", alt: "" }));
            const view = views[viewIndex];
            return <div key={viewIndex} className="space-y-2 pt-2">
              <p className="text-xs">视角 {viewIndex + 1} · 留空时使用系列整机图</p>
              <ZysMedia item={view} patch={(update) => patch({
                models: content.models.map((entry) => entry.id === item.id ? {
                  ...entry, views: views.map((image, i) => i === viewIndex ? { ...image, ...update } : image),
                } : entry),
              })} />
            </div>;
          })}
        </details>
      </article>)}
      <BufferedTextField label="可选激光功率 (W，逗号分隔)" value={content.power.join(", ")} onCommit={(value) => {
        const power = value.split(",").map(Number);
        if (power.length <= 15 && power.every((number) => Number.isInteger(number) && number > 0)) patch({ power: [...new Set(power)] });
      }} />
      <ZysEditableList items={content.specs} onChange={(specs) => patch({ specs })} max={24} create={() => ({ label: "", value: "" })} render={(item, update) => <>
        <TextField label="参数名称" value={item.label} onChange={(label) => update({ label })} />
        <TextField label="参数值与单位" value={item.value} onChange={(value) => update({ value })} />
      </>} />
    </Panel>;
}

const zystModelFields = [
  ["length", "板材工作长度 (mm)"], ["width", "板材工作宽度 (mm)"], ["xTravel", "X 轴行程 (mm)"],
  ["yTravel", "Y 轴行程 (mm)"], ["acceleration", "最大加速度 (g)"],
] as const;
const zystLimitFields: Record<keyof ZystContent["limits"], string> = {
  z_travel_mm: "Z 轴行程 (mm)",
  laser_power_min_w: "最小激光功率 (W)",
  laser_power_max_w: "最大激光功率 (W)",
  max_travel_m_min: "最大运行速度 (m/min)",
  positioning_accuracy_plus_minus_mm: "定位精度 ± (mm)",
  repeat_positioning_accuracy_plus_minus_mm: "重复定位精度 ± (mm)",
  round_tube_od_min_mm: "圆管最小外径 (mm)",
  round_tube_od_max_mm: "圆管最大外径 (mm)",
  square_tube_side_min_mm: "方管最小外边长 (mm)",
  square_tube_side_max_mm: "方管最大外边长 (mm)",
};

function ZystModelEditor({ content, patch }: { content: ZystContent; patch(value: Partial<ZystContent>): void }) {
  const update = (changes: Partial<ZystContent>) => {
    if (zystContentSchema.safeParse({ ...content, ...changes }).success) patch(changes);
  };
  return <Panel title="五款 ZYST 型号与共用参数" description="板材工作幅面与各轴行程分开保存。修改生产数据后请替换配套 PDF。">
    {content.models.map((item) => <article key={item.id} className="space-y-2 rounded border p-3">
      <strong>{item.id}</strong>
      {zystModelFields.map(([key, label]) => <BufferedTextField key={key} label={label} value={String(item[key])} onCommit={(value) => {
        update({ models: content.models.map((entry) => entry.id === item.id ? { ...entry, [key]: Number(value) } : entry) });
      }} />)}
    </article>)}
    <h4 className="font-semibold">共用参数</h4>
    {(Object.keys(zystLimitFields) as Array<keyof ZystContent["limits"]>).map((key) => <BufferedTextField key={key} label={zystLimitFields[key]} value={String(content.limits[key])} onCommit={(value) => {
      update({ limits: { ...content.limits, [key]: Number(value) } });
    }} />)}
  </Panel>;
}
