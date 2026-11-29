"use client";

import { ArrowDown, ArrowUp, BarChart3, Eye, ImageIcon, Layers3, Plus, Save, SearchCheck, Settings2, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { MediaAssetPicker } from "@/components/admin/pages/MediaAssetPicker";
import type { SmartFinderDocument, SmartFinderOption } from "@/lib/machine-finder/smart-config";

type AdminProduct = { id: string; name: string; slug: string; status: string; category: { name: string; slug: string }; aliases: string[]; machineFinderConfig: null | { id: string; enabled: boolean; status: string; title: string | null; description: string | null; imagePath: string | null; version: number } };
type AdminData = { smartSettings: { version: number | null; document: SmartFinderDocument; published: boolean }; products: AdminProduct[]; events: Array<{ id: string; type: string; categoryKey: string | null; productId: string | null; query: string | null; result: unknown; occurredAt: string }> };
type Tab = "appearance" | "dimensions" | "relations" | "products" | "publish" | "analytics";

const inputClass = "mt-1 h-10 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm outline-none focus:border-[#78BD00] focus:ring-2 focus:ring-[#78BD00]/20";
const areaClass = "mt-1 min-h-24 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#78BD00] focus:ring-2 focus:ring-[#78BD00]/20";
const tabs: Array<{ id: Tab; label: string; icon: typeof Settings2 }> = [
  { id: "appearance", label: "页面外观与文案", icon: Settings2 }, { id: "dimensions", label: "维度与选项", icon: Layers3 },
  { id: "relations", label: "设备关联规则", icon: SearchCheck }, { id: "products", label: "产品图片与文案", icon: ImageIcon },
  { id: "publish", label: "预览与发布", icon: Eye }, { id: "analytics", label: "行为统计", icon: BarChart3 },
];

export function MachineFinderAdminEditor({ initialData }: { initialData: AdminData }) {
  const [document, setDocument] = useState(initialData.smartSettings.document);
  const [settingsVersion, setSettingsVersion] = useState(initialData.smartSettings.version);
  const [publish, setPublish] = useState(initialData.smartSettings.published);
  const [tab, setTab] = useState<Tab>("appearance");
  const [activeDimension, setActiveDimension] = useState(0);
  const [activeOption, setActiveOption] = useState(0);
  const [selectedProductId, setSelectedProductId] = useState(initialData.products[0]?.id ?? "");
  const [productDraft, setProductDraft] = useState(() => presentationDraft(initialData.products[0]));
  const [presentationVersions, setPresentationVersions] = useState<Record<string, number | null>>(() => Object.fromEntries(initialData.products.map((product) => [product.id, product.machineFinderConfig?.version ?? null])));
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const dimension = document.dimensions[activeDimension];
  const option = dimension?.options[activeOption];
  const selectedProduct = initialData.products.find((product) => product.id === selectedProductId);
  const groupedProducts = useMemo(() => {
    const groups = new Map<string, AdminProduct[]>();
    for (const product of initialData.products) groups.set(product.category.name, [...(groups.get(product.category.name) ?? []), product]);
    return groups;
  }, [initialData.products]);

  function updateDimension(changes: Partial<SmartFinderDocument["dimensions"][number]>) {
    setDocument((current) => ({ ...current, dimensions: current.dimensions.map((entry, index) => index === activeDimension ? { ...entry, ...changes } : entry) }));
  }
  function updateOption(changes: Partial<SmartFinderOption>) {
    if (!dimension || !option) return;
    updateDimension({ options: dimension.options.map((entry, index) => index === activeOption ? { ...entry, ...changes } : entry) });
  }
  function moveOption(direction: -1 | 1) {
    if (!dimension) return;
    const target = activeOption + direction;
    if (target < 0 || target >= dimension.options.length) return;
    const next = [...dimension.options];
    [next[activeOption], next[target]] = [next[target], next[activeOption]];
    updateDimension({ options: next.map((entry, position) => ({ ...entry, position })) });
    setActiveOption(target);
  }
  async function saveSmart() {
    setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/admin/machine-finder", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ scope: "SMART_FINDER", version: settingsVersion, publish, document }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "保存失败，请检查配置。");
      setSettingsVersion(body.settingsVersion); setMessage(publish ? "八维智能选型已保存并发布到 Products 页面。" : "草稿已保存，前台继续使用上一次发布版本。");
    } catch (error) { setMessage(error instanceof Error ? error.message : "保存失败。"); } finally { setSaving(false); }
  }
  async function saveProduct() {
    if (!selectedProduct) return;
    setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/admin/machine-finder", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ scope: "PRODUCT_PRESENTATION", productId: selectedProduct.id, version: presentationVersions[selectedProduct.id] ?? null, enabled: productDraft.enabled, publish: productDraft.publish, title: productDraft.title, description: productDraft.description, imagePath: productDraft.imagePath, aliases: productDraft.aliases.split("\n").map((value) => value.trim()).filter(Boolean) }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "产品展示资料保存失败。");
      setPresentationVersions((current) => ({ ...current, [selectedProduct.id]: body.productVersion })); setMessage("产品选型图片、文案和搜索别名已保存。");
    } catch (error) { setMessage(error instanceof Error ? error.message : "保存失败。"); } finally { setSaving(false); }
  }
  function chooseProduct(productId: string) {
    setSelectedProductId(productId); setProductDraft(presentationDraft(initialData.products.find((product) => product.id === productId)));
  }

  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold text-[#5F9500]">PRODUCTS / SMART MACHINE FINDER</p><h1 className="mt-2 text-3xl font-semibold">智能设备选型中心</h1><p className="mt-2 text-sm text-neutral-600">维护 Products 页八个选型维度、图标、关联规则、真实设备图片、文案和发布状态。</p></div><div className="flex gap-2"><Link href="/products#smart-machine-finder" target="_blank" className="rounded-md border px-4 py-2 text-sm font-semibold">前台预览</Link><button type="button" disabled={saving} onClick={tab === "products" ? saveProduct : saveSmart} className="inline-flex items-center gap-2 rounded-md bg-[#78BD00] px-4 py-2 text-sm font-bold text-black disabled:opacity-50"><Save size={17} />{saving ? "保存中…" : tab === "products" ? "保存产品资料" : "保存配置"}</button></div></div>
    {message ? <p className="rounded-md border border-[#78BD00]/30 bg-[#78BD00]/10 px-4 py-3 text-sm">{message}</p> : null}
    <div className="grid gap-6 xl:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="self-start rounded-xl border bg-[#101820] p-2 text-white xl:sticky xl:top-24">{tabs.map((entry) => { const Icon = entry.icon; return <button key={entry.id} type="button" onClick={() => setTab(entry.id)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold ${tab === entry.id ? "bg-[#78BD00] text-black" : "hover:bg-white/10"}`}><Icon size={18} />{entry.label}</button>; })}</aside>
      <main className="space-y-6">
        {tab === "appearance" ? <AppearanceEditor document={document} setDocument={setDocument} /> : null}
        {tab === "dimensions" ? <section className="rounded-xl border bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold">维度与选项</h2><p className="text-sm text-neutral-500">八个维度固定保留；选项支持改名、排序、增减、隐藏和单选/多选。</p></div><label className="text-sm font-medium">选择维度<select className={inputClass} value={activeDimension} onChange={(event) => { setActiveDimension(Number(event.target.value)); setActiveOption(0); }}>{document.dimensions.map((entry, index) => <option key={entry.id} value={index}>{entry.number} · {entry.label}</option>)}</select></label></div>
          {dimension ? <><div className="mt-5 grid gap-4 md:grid-cols-3"><label className="text-sm font-medium">导航名称<input className={inputClass} value={dimension.label} onChange={(event) => updateDimension({ label: event.target.value })} /></label><label className="text-sm font-medium">内容标题<input className={inputClass} value={dimension.title} onChange={(event) => updateDimension({ title: event.target.value })} /></label><label className="text-sm font-medium">维度图标名<input className={inputClass} value={dimension.icon} onChange={(event) => updateDimension({ icon: event.target.value })} /></label><label className="text-sm font-medium md:col-span-2">说明<input className={inputClass} value={dimension.description} onChange={(event) => updateDimension({ description: event.target.value })} /></label><label className="text-sm font-medium">选择方式<select className={inputClass} value={dimension.selectionMode} onChange={(event) => updateDimension({ selectionMode: event.target.value as "SINGLE" | "MULTIPLE" })}><option value="SINGLE">单选</option><option value="MULTIPLE">多选</option></select></label></div>
          <div className="mt-6 grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]"><div className="space-y-2"><button type="button" className="flex w-full items-center justify-center gap-2 rounded-md border border-dashed px-3 py-2 text-sm font-semibold" onClick={() => { const next = [...dimension.options, newOption(dimension.options.length)]; updateDimension({ options: next }); setActiveOption(next.length - 1); }}><Plus size={16} />增加选项</button>{dimension.options.map((entry, index) => <button key={`${entry.id}-${index}`} type="button" onClick={() => setActiveOption(index)} className={`flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-sm ${activeOption === index ? "border-[#78BD00] bg-[#78BD00]/10" : ""}`}><span>{String(index + 1).padStart(2, "0")} · {entry.label}</span><span className={entry.enabled ? "text-[#5F9500]" : "text-neutral-400"}>{entry.enabled ? "显示" : "隐藏"}</span></button>)}</div>
          {option ? <div className="rounded-lg border p-4"><div className="flex items-center justify-between"><strong>选项配置</strong><div className="flex gap-1"><button type="button" className="p-2" aria-label="上移" onClick={() => moveOption(-1)}><ArrowUp size={17} /></button><button type="button" className="p-2" aria-label="下移" onClick={() => moveOption(1)}><ArrowDown size={17} /></button><button type="button" className="p-2 text-red-600" aria-label="删除" onClick={() => { updateDimension({ options: dimension.options.filter((_, index) => index !== activeOption).map((entry, position) => ({ ...entry, position })) }); setActiveOption(Math.max(0, activeOption - 1)); }}><Trash2 size={17} /></button></div></div><div className="mt-3 grid gap-3 md:grid-cols-2"><label className="text-xs font-medium">名称<input className={inputClass} value={option.label} onChange={(event) => updateOption({ label: event.target.value })} /></label><label className="text-xs font-medium">图标名<input className={inputClass} value={option.icon} onChange={(event) => updateOption({ icon: event.target.value })} /></label><label className="text-xs font-medium">唯一键<input className={inputClass} value={option.id} onChange={(event) => updateOption({ id: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} /></label><label className="flex items-end gap-2 pb-3 text-xs"><input type="checkbox" checked={option.enabled} onChange={(event) => updateOption({ enabled: event.target.checked })} />在前台显示</label><label className="text-xs font-medium md:col-span-2">搜索别名（每行一个）<textarea className={areaClass} value={option.aliases.join("\n")} onChange={(event) => updateOption({ aliases: event.target.value.split("\n").map((value) => value.trim()).filter(Boolean) })} /></label></div></div> : null}</div></> : null}
        </section> : null}
        {tab === "relations" ? <RelationsEditor document={document} dimension={dimension} option={option} activeDimension={activeDimension} activeOption={activeOption} setActiveDimension={setActiveDimension} setActiveOption={setActiveOption} updateOption={updateOption} groupedProducts={groupedProducts} /> : null}
        {tab === "products" ? <ProductEditor selectedProduct={selectedProduct} selectedProductId={selectedProductId} chooseProduct={chooseProduct} groupedProducts={groupedProducts} draft={productDraft} setDraft={setProductDraft} /> : null}
        {tab === "publish" ? <section className="rounded-xl border bg-white p-5"><h2 className="text-lg font-semibold">预览与发布</h2><p className="mt-1 text-sm text-neutral-500">草稿不会影响前台；勾选发布后保存，Products 页面才读取这次配置。</p><div className="mt-5 flex flex-wrap items-center gap-5 rounded-lg border bg-neutral-50 p-4"><label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={publish} onChange={(event) => setPublish(event.target.checked)} />保存时同步发布</label><span className="text-sm text-neutral-500">当前版本：{settingsVersion ?? "尚未创建"}</span><span className={`rounded-full px-3 py-1 text-xs font-bold ${initialData.smartSettings.published ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>{initialData.smartSettings.published ? "已有发布版本" : "仅草稿"}</span></div><div className="mt-5 flex gap-3"><button type="button" onClick={saveSmart} disabled={saving} className="inline-flex items-center gap-2 rounded-md bg-[#78BD00] px-4 py-2 text-sm font-bold text-black"><Save size={17} />保存{publish ? "并发布" : "草稿"}</button><Link href="/products#smart-machine-finder" target="_blank" className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold"><Eye size={17} />查看前台</Link></div></section> : null}
        {tab === "analytics" ? <Analytics events={initialData.events} /> : null}
      </main>
    </div>
  </div>;
}

function AppearanceEditor({ document, setDocument }: { document: SmartFinderDocument; setDocument: React.Dispatch<React.SetStateAction<SmartFinderDocument>> }) {
  return <section className="rounded-xl border bg-white p-5"><h2 className="text-lg font-semibold">页面外观与文案</h2><p className="mt-1 text-sm text-neutral-500">前台字体尺寸与 Products 首屏保持同一视觉等级，以下内容可直接修改。</p><label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={document.enabled} onChange={(event) => setDocument((current) => ({ ...current, enabled: event.target.checked }))} />启用智能选型模块</label><div className="mt-4 grid gap-4 md:grid-cols-2">{(Object.keys(document.content) as Array<keyof SmartFinderDocument["content"]>).map((key) => <label key={key} className={`text-sm font-medium ${key.toLowerCase().includes("description") || key === "subtitle" ? "md:col-span-2" : ""}`}>{copyLabel(key)}{key.toLowerCase().includes("description") || key === "subtitle" ? <textarea className={areaClass} value={document.content[key]} onChange={(event) => setDocument((current) => ({ ...current, content: { ...current.content, [key]: event.target.value } }))} /> : <input className={inputClass} value={document.content[key]} onChange={(event) => setDocument((current) => ({ ...current, content: { ...current.content, [key]: event.target.value } }))} />}</label>)}</div></section>;
}

function RelationsEditor({ document, dimension, option, activeDimension, activeOption, setActiveDimension, setActiveOption, updateOption, groupedProducts }: { document: SmartFinderDocument; dimension: SmartFinderDocument["dimensions"][number] | undefined; option: SmartFinderOption | undefined; activeDimension: number; activeOption: number; setActiveDimension: (value: number) => void; setActiveOption: (value: number) => void; updateOption: (changes: Partial<SmartFinderOption>) => void; groupedProducts: Map<string, AdminProduct[]> }) {
  return <section className="rounded-xl border bg-white p-5"><h2 className="text-lg font-semibold">设备关联规则</h2><p className="mt-1 text-sm text-neutral-500">同一维度内多选按“或”，不同限制维度按“且”。未验证关系只显示为工程确认，不会标记为已验证。</p><div className="mt-4 grid gap-4 md:grid-cols-2"><label className="text-sm font-medium">维度<select className={inputClass} value={activeDimension} onChange={(event) => { setActiveDimension(Number(event.target.value)); setActiveOption(0); }}>{document.dimensions.map((entry, index) => <option key={entry.id} value={index}>{entry.number} · {entry.label}</option>)}</select></label><label className="text-sm font-medium">选项<select className={inputClass} value={activeOption} onChange={(event) => setActiveOption(Number(event.target.value))}>{dimension?.options.map((entry, index) => <option key={`${entry.id}-${index}`} value={index}>{entry.label}</option>)}</select></label></div>{option ? <div className="mt-5 grid gap-4 md:grid-cols-2"><label className="text-sm font-medium">验证状态<select className={inputClass} value={option.status} onChange={(event) => updateOption({ status: event.target.value as SmartFinderOption["status"] })}><option value="VERIFIED">已验证</option><option value="CONDITIONAL">有条件适用</option><option value="UNVERIFIED">待验证</option><option value="UNSUPPORTED">不支持</option></select></label><label className="text-sm font-medium">关联产品分类键（每行一个）<textarea className={areaClass} value={option.categoryKeys.join("\n")} onChange={(event) => updateOption({ categoryKeys: event.target.value.split("\n").map((value) => value.trim()).filter(Boolean) })} /></label><label className="text-sm font-medium md:col-span-2">推荐理由<textarea className={areaClass} value={option.reason} onChange={(event) => updateOption({ reason: event.target.value })} /></label><label className="text-sm font-medium md:col-span-2">精确关联产品（可多选）<select multiple className="mt-1 min-h-64 w-full rounded-md border border-neutral-300 bg-white p-2 text-sm" value={option.productIds} onChange={(event) => updateOption({ productIds: Array.from(event.currentTarget.selectedOptions).map((entry) => entry.value) })}>{Array.from(groupedProducts.entries()).map(([category, entries]) => <optgroup key={category} label={category}>{entries.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</optgroup>)}</select><span className="mt-1 block text-xs text-neutral-500">按住 Ctrl / Command 可多选。分类关系适合整个系列，精确关系适合单个产品。</span></label></div> : null}</section>;
}

function ProductEditor({ selectedProduct, selectedProductId, chooseProduct, groupedProducts, draft, setDraft }: { selectedProduct: AdminProduct | undefined; selectedProductId: string; chooseProduct: (id: string) => void; groupedProducts: Map<string, AdminProduct[]>; draft: ReturnType<typeof presentationDraft>; setDraft: React.Dispatch<React.SetStateAction<ReturnType<typeof presentationDraft>>> }) {
  return <section className="rounded-xl border bg-white p-5"><div className="flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-lg font-semibold">真实产品图片与文案</h2><p className="text-sm text-neutral-500">Matching Machines 卡片读取这里发布的图片和文案；为空时自动沿用产品资料。</p></div><label className="text-sm font-medium">选择产品<select className={inputClass} value={selectedProductId} onChange={(event) => chooseProduct(event.target.value)}>{Array.from(groupedProducts.entries()).map(([category, entries]) => <optgroup key={category} label={category}>{entries.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</optgroup>)}</select></label></div>{selectedProduct ? <div className="mt-5 grid gap-4 md:grid-cols-2"><label className="text-sm font-medium">卡片标题<input className={inputClass} value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} /></label><label className="text-sm font-medium">图片地址<input className={inputClass} value={draft.imagePath} onChange={(event) => setDraft((current) => ({ ...current, imagePath: event.target.value }))} /><span className="mt-2 block"><MediaAssetPicker label="从媒体资源库选择真实机器图" kind="image" onSelect={(asset) => setDraft((current) => ({ ...current, imagePath: asset.url }))} /></span></label><label className="text-sm font-medium md:col-span-2">产品说明<textarea className={areaClass} value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} /></label><label className="text-sm font-medium md:col-span-2">搜索别名（每行一个）<textarea className={areaClass} value={draft.aliases} onChange={(event) => setDraft((current) => ({ ...current, aliases: event.target.value }))} /></label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.enabled} onChange={(event) => setDraft((current) => ({ ...current, enabled: event.target.checked }))} />允许在选型结果中显示</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.publish} onChange={(event) => setDraft((current) => ({ ...current, publish: event.target.checked }))} />发布这套产品展示资料</label></div> : null}</section>;
}

function Analytics({ events }: { events: AdminData["events"] }) {
  return <section className="rounded-xl border bg-white p-5"><h2 className="text-lg font-semibold">最近选型行为</h2><p className="mt-1 text-sm text-neutral-500">记录搜索、维度选择、选项选择、结果查看和产品点击，不保存姓名、邮箱或电话。</p><div className="mt-4 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="bg-neutral-50"><tr><th className="px-3 py-2">时间</th><th className="px-3 py-2">事件</th><th className="px-3 py-2">维度 / 分类</th><th className="px-3 py-2">搜索或选项</th><th className="px-3 py-2">产品</th></tr></thead><tbody>{events.length ? events.map((event) => <tr key={event.id} className="border-t"><td className="whitespace-nowrap px-3 py-2">{new Date(event.occurredAt).toLocaleString("zh-CN")}</td><td className="px-3 py-2 font-medium">{event.type}</td><td className="px-3 py-2">{event.categoryKey || "—"}</td><td className="px-3 py-2">{event.query || "—"}</td><td className="px-3 py-2">{event.productId || "—"}</td></tr>) : <tr><td colSpan={5} className="px-3 py-8 text-center text-neutral-500">暂无选型记录</td></tr>}</tbody></table></div></section>;
}

function presentationDraft(product?: AdminProduct) { return { enabled: product?.machineFinderConfig?.enabled ?? true, publish: product?.machineFinderConfig?.status === "PUBLISHED", title: product?.machineFinderConfig?.title ?? "", description: product?.machineFinderConfig?.description ?? "", imagePath: product?.machineFinderConfig?.imagePath ?? "", aliases: product?.aliases.join("\n") ?? "" }; }
function newOption(position: number): SmartFinderOption { return { id: `new-option-${Date.now()}`, label: "New Option", icon: "Square", aliases: [], enabled: true, position, categoryKeys: [], productIds: [], unsupportedProductIds: [], status: "UNVERIFIED", reason: "Engineering confirmation required for this selection." }; }
function copyLabel(key: keyof SmartFinderDocument["content"]) { const labels: Record<keyof SmartFinderDocument["content"], string> = { eyebrow: "眉题", title: "主标题", subtitle: "副标题", searchPlaceholder: "搜索框提示", selectedLabel: "已选标签", clearLabel: "清空按钮", viewMatchesLabel: "查看匹配设备按钮", matchingTitle: "结果区标题", matchingSubtitle: "结果区说明", exploreLabel: "产品卡片按钮", showMoreLabel: "加载更多按钮", noResultsTitle: "无结果标题", noResultsDescription: "无结果说明" }; return labels[key]; }
