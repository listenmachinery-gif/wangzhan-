"use client";

import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { MediaAssetPicker } from "@/components/admin/pages/MediaAssetPicker";
import type { MachineFinderContent } from "@/lib/machine-finder/config";

type AdminField = {
  id: string;
  key: string;
  label: string;
  type: "SELECT" | "NUMBER" | "TEXT";
  unit: string;
  operator: "EQUALS" | "IN" | "MAX" | "MIN" | "RANGE";
  required: boolean;
  options: Array<{ label: string; value: string }>;
  placeholder: string;
  position: number;
  status: "DRAFT" | "VERIFIED" | "DISABLED";
};

type AdminEnvelope = { id: string; name: string; context: unknown; criteria: unknown; status: "DRAFT" | "VERIFIED" | "DISABLED"; evidence: unknown; priority: number };
type AdminProduct = {
  id: string; name: string; slug: string; status: string; category: { name: string; slug: string }; aliases: string[];
  machineFinderConfig: null | { id: string; enabled: boolean; status: string; title: string | null; description: string | null; imagePath: string | null; version: number; fields: AdminField[] };
  models: Array<{ id: string; name: string; sku: string | null; capabilityEnvelopes: AdminEnvelope[] }>;
};

type AdminData = {
  settings: { version: number | null; content: MachineFinderContent; published: boolean };
  products: AdminProduct[];
  events: Array<{ id: string; type: string; categoryKey: string | null; productId: string | null; modelId: string | null; query: string | null; result: unknown; occurredAt: string }>;
};

const inputClass = "mt-1 h-10 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm outline-none focus:border-[#78BD00] focus:ring-2 focus:ring-[#78BD00]/20";
const areaClass = "mt-1 min-h-24 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#78BD00] focus:ring-2 focus:ring-[#78BD00]/20";

function asOptions(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => entry && typeof entry === "object" && "label" in entry && "value" in entry
    ? [{ label: String(entry.label), value: String(entry.value) }]
    : []);
}

export function MachineFinderAdminEditor({ initialData }: { initialData: AdminData }) {
  const [settings, setSettings] = useState(initialData.settings);
  const [products, setProducts] = useState(initialData.products);
  const [selectedId, setSelectedId] = useState(initialData.products[0]?.id ?? "");
  const [draft, setDraft] = useState(() => makeDraft(initialData.products[0]));
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const selected = products.find((product) => product.id === selectedId) ?? null;
  const grouped = useMemo(() => {
    const groups = new Map<string, AdminProduct[]>();
    for (const product of products) groups.set(product.category.name, [...(groups.get(product.category.name) ?? []), product]);
    return groups;
  }, [products]);

  function chooseProduct(id: string) {
    const product = products.find((candidate) => candidate.id === id) ?? null;
    setSelectedId(id);
    setDraft(makeDraft(product));
    setMessage("");
  }

  function updateField(index: number, changes: Partial<AdminField>) {
    setDraft((current) => ({ ...current, fields: current.fields.map((field, fieldIndex) => fieldIndex === index ? { ...field, ...changes } : field) }));
  }

  function moveField(index: number, direction: -1 | 1) {
    setDraft((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.fields.length) return current;
      const fields = [...current.fields];
      [fields[index], fields[target]] = [fields[target], fields[index]];
      return { ...current, fields };
    });
  }

  async function save() {
    if (!selected) return;
    setSaving(true);
    setMessage("");
    try {
      const models = selected.models.map((model) => ({ id: model.id, envelopes: JSON.parse(draft.envelopes[model.id] || "[]") }));
      const response = await fetch("/api/admin/machine-finder", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          settings: { version: settings.version, publish: settings.published, content: settings.content },
          product: {
            productId: selected.id,
            version: selected.machineFinderConfig?.version ?? null,
            enabled: draft.enabled,
            publish: draft.published,
            title: draft.title,
            description: draft.description,
            imagePath: draft.imagePath,
            aliases: draft.aliases.split("\n").map((value) => value.trim()).filter(Boolean),
            fields: draft.fields.map((field, position) => ({ ...field, position, options: asOptions(field.options) })),
            models,
          },
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "保存失败，请检查字段和能力记录。");
      setSettings((current) => ({ ...current, version: body.settingsVersion }));
      setProducts((current) => current.map((product) => product.id === selected.id ? {
        ...product,
        aliases: draft.aliases.split("\n").map((value) => value.trim()).filter(Boolean),
        machineFinderConfig: {
          id: product.machineFinderConfig?.id ?? "saved",
          enabled: draft.enabled,
          status: draft.published ? "PUBLISHED" : "DRAFT",
          title: draft.title,
          description: draft.description,
          imagePath: draft.imagePath,
          version: body.productVersion,
          fields: draft.fields,
        },
      } : product));
      setMessage(draft.published ? "已保存并发布，Products 页面会读取最新配置。" : "草稿已保存，前台仍使用上一次已发布配置。");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "保存失败。");
    } finally {
      setSaving(false);
    }
  }

  if (!selected) return <p>当前没有可配置产品。</p>;

  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-sm font-semibold text-[#5F9500]">产品数据</p><h1 className="mt-2 text-3xl font-semibold">智能设备选型</h1><p className="mt-2 text-sm text-neutral-600">维护 Products 页选型器文案、产品图片、动态字段、搜索别名及经过验证的型号能力记录。</p></div>
      <div className="flex gap-2"><Link href="/products#intelligent-machine-finder" target="_blank" className="rounded-md border px-4 py-2 text-sm font-semibold">前台预览</Link><button type="button" disabled={saving} onClick={save} className="inline-flex items-center gap-2 rounded-md bg-[#78BD00] px-4 py-2 text-sm font-bold text-black disabled:opacity-50"><Save size={17} />{saving ? "保存中…" : "保存配置"}</button></div>
    </div>
    {message ? <p className="rounded-md border border-[#78BD00]/30 bg-[#78BD00]/10 px-4 py-3 text-sm">{message}</p> : null}

    <section className="rounded-xl border bg-white p-5">
      <div className="flex items-center justify-between gap-4"><div><h2 className="text-lg font-semibold">全局文案</h2><p className="text-sm text-neutral-500">控制 Products 页整合选型器的标题与操作文案。</p></div><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={settings.published} onChange={(event) => setSettings((current) => ({ ...current, published: event.target.checked }))} />保存时同步发布</label></div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">{(Object.keys(settings.content) as Array<keyof MachineFinderContent>).map((key) => <label key={key} className="text-sm font-medium">{key}<input className={inputClass} value={settings.content[key]} onChange={(event) => setSettings((current) => ({ ...current, content: { ...current.content, [key]: event.target.value } }))} /></label>)}</div>
    </section>

    <div className="grid gap-6 xl:grid-cols-[290px_minmax(0,1fr)]">
      <aside className="self-start rounded-xl border bg-white p-4 xl:sticky xl:top-24"><label className="text-sm font-semibold">选择产品<select className={inputClass} value={selectedId} onChange={(event) => chooseProduct(event.target.value)}>{Array.from(grouped.entries()).map(([category, entries]) => <optgroup key={category} label={category}>{entries.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</optgroup>)}</select></label><div className="mt-4 space-y-2 text-xs text-neutral-500"><p>分类：{selected.category.name}</p><p>公开路径：/products/{selected.slug}</p><p>型号数量：{selected.models.length}</p><p>配置状态：{selected.machineFinderConfig?.status ?? "未创建"}</p></div></aside>
      <main className="space-y-6">
        <section className="rounded-xl border bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold">产品展示配置</h2><p className="text-sm text-neutral-500">标题、说明和图片为空时自动沿用产品资料。</p></div><div className="flex gap-4 text-sm"><label className="flex items-center gap-2"><input type="checkbox" checked={draft.enabled} onChange={(event) => setDraft((current) => ({ ...current, enabled: event.target.checked }))} />启用选型</label><label className="flex items-center gap-2"><input type="checkbox" checked={draft.published} onChange={(event) => setDraft((current) => ({ ...current, published: event.target.checked }))} />发布此产品配置</label></div></div><div className="mt-4 grid gap-4 md:grid-cols-2"><label className="text-sm font-medium">显示标题<input className={inputClass} value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} /></label><label className="text-sm font-medium">图片地址<input className={inputClass} value={draft.imagePath} onChange={(event) => setDraft((current) => ({ ...current, imagePath: event.target.value }))} /><span className="mt-2 block"><MediaAssetPicker label="从媒体资源库选择产品图" kind="image" onSelect={(asset) => setDraft((current) => ({ ...current, imagePath: asset.url }))} /></span></label><label className="text-sm font-medium md:col-span-2">产品说明<textarea className={areaClass} value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} /></label><label className="text-sm font-medium md:col-span-2">搜索别名（每行一个）<textarea className={areaClass} value={draft.aliases} onChange={(event) => setDraft((current) => ({ ...current, aliases: event.target.value }))} /></label></div></section>

        <section className="rounded-xl border bg-white p-5"><div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">动态选型字段</h2><p className="text-sm text-neutral-500">字段顺序就是前台显示顺序；发布前请确认单位与能力记录一致。</p></div><button type="button" onClick={() => setDraft((current) => ({ ...current, fields: [...current.fields, newField(current.fields.length)] }))} className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold"><Plus size={16} />增加字段</button></div><div className="mt-4 space-y-4">{draft.fields.map((field, index) => <article key={field.id || `${field.key}-${index}`} className="rounded-lg border p-4"><div className="flex items-center justify-between"><strong>字段 {index + 1}</strong><div className="flex gap-1"><button type="button" aria-label="上移" onClick={() => moveField(index, -1)} className="p-2"><ArrowUp size={16} /></button><button type="button" aria-label="下移" onClick={() => moveField(index, 1)} className="p-2"><ArrowDown size={16} /></button><button type="button" aria-label="删除" onClick={() => setDraft((current) => ({ ...current, fields: current.fields.filter((_, fieldIndex) => fieldIndex !== index) }))} className="p-2 text-red-600"><Trash2 size={16} /></button></div></div><div className="mt-3 grid gap-3 md:grid-cols-4"><label className="text-xs">字段键<input className={inputClass} value={field.key} onChange={(event) => updateField(index, { key: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} /></label><label className="text-xs">前台标签<input className={inputClass} value={field.label} onChange={(event) => updateField(index, { label: event.target.value })} /></label><label className="text-xs">控件<select className={inputClass} value={field.type} onChange={(event) => updateField(index, { type: event.target.value as AdminField["type"] })}><option value="SELECT">下拉选择</option><option value="NUMBER">数字输入</option><option value="TEXT">文字输入</option></select></label><label className="text-xs">匹配规则<select className={inputClass} value={field.operator} onChange={(event) => updateField(index, { operator: event.target.value as AdminField["operator"] })}><option value="EQUALS">完全相等</option><option value="IN">包含选项</option><option value="MAX">需求不超过能力</option><option value="MIN">能力不少于需求</option><option value="RANGE">范围内</option></select></label><label className="text-xs">单位<input className={inputClass} value={field.unit} onChange={(event) => updateField(index, { unit: event.target.value })} /></label><label className="text-xs">占位提示<input className={inputClass} value={field.placeholder} onChange={(event) => updateField(index, { placeholder: event.target.value })} /></label><label className="text-xs">状态<select className={inputClass} value={field.status} onChange={(event) => updateField(index, { status: event.target.value as AdminField["status"] })}><option value="DRAFT">草稿</option><option value="VERIFIED">已验证</option><option value="DISABLED">停用</option></select></label><label className="flex items-end gap-2 pb-3 text-xs"><input type="checkbox" checked={field.required} onChange={(event) => updateField(index, { required: event.target.checked })} />必填</label>{field.type === "SELECT" ? <label className="text-xs md:col-span-4">选项（每行“标签|值”）<textarea className={areaClass} value={asOptions(field.options).map((option) => `${option.label}|${option.value}`).join("\n")} onChange={(event) => updateField(index, { options: event.target.value.split("\n").filter(Boolean).map((line) => { const [label, value = label] = line.split("|"); return { label: label.trim(), value: value.trim() }; }) })} /></label> : null}</div></article>)}</div></section>

        <section className="rounded-xl border bg-white p-5"><h2 className="text-lg font-semibold">型号能力记录</h2><p className="mt-1 text-sm text-neutral-500">每个 JSON 数组元素是一条完整能力包络。只有 VERIFIED 且同一条记录满足全部条件时，前台才会推荐该型号。</p><div className="mt-4 space-y-4">{selected.models.length ? selected.models.map((model) => <label key={model.id} className="block rounded-lg border p-4 text-sm font-medium"><span>{model.name}{model.sku ? ` · ${model.sku}` : ""}</span><textarea className={`${areaClass} min-h-56 font-mono text-xs`} value={draft.envelopes[model.id] ?? "[]"} onChange={(event) => setDraft((current) => ({ ...current, envelopes: { ...current.envelopes, [model.id]: event.target.value } }))} /></label>) : <p className="rounded-lg border border-dashed p-6 text-sm text-neutral-500">此产品尚无真实型号。请先到“型号参数”录入，系统不会虚构型号。</p>}</div></section>
      </main>
    </div>
    <section className="rounded-xl border bg-white p-5"><h2 className="text-lg font-semibold">最近选型记录</h2><p className="mt-1 text-sm text-neutral-500">仅记录分类、搜索、技术参数匹配状态和询盘动作，不保存姓名、邮箱或电话。</p><div className="mt-4 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="bg-neutral-50"><tr><th className="px-3 py-2">时间</th><th className="px-3 py-2">事件</th><th className="px-3 py-2">分类</th><th className="px-3 py-2">搜索词</th><th className="px-3 py-2">产品 / 型号</th></tr></thead><tbody>{initialData.events.length ? initialData.events.map((event) => <tr key={event.id} className="border-t"><td className="whitespace-nowrap px-3 py-2">{new Date(event.occurredAt).toLocaleString("zh-CN")}</td><td className="px-3 py-2 font-medium">{event.type}</td><td className="px-3 py-2">{event.categoryKey || "—"}</td><td className="px-3 py-2">{event.query || "—"}</td><td className="px-3 py-2">{event.productId || "—"}{event.modelId ? ` / ${event.modelId}` : ""}</td></tr>) : <tr><td colSpan={5} className="px-3 py-8 text-center text-neutral-500">暂无选型记录</td></tr>}</tbody></table></div></section>
  </div>;
}

function makeDraft(product: AdminProduct | null | undefined) {
  const config = product?.machineFinderConfig;
  return {
    enabled: config?.enabled ?? false,
    published: config?.status === "PUBLISHED",
    title: config?.title ?? "",
    description: config?.description ?? "",
    imagePath: config?.imagePath ?? "",
    aliases: product?.aliases.join("\n") ?? "",
    fields: (config?.fields ?? []).map((field) => ({ ...field, type: field.type as AdminField["type"], operator: field.operator as AdminField["operator"], status: field.status as AdminField["status"], options: asOptions(field.options) })),
    envelopes: Object.fromEntries((product?.models ?? []).map((model) => [model.id, JSON.stringify(model.capabilityEnvelopes.map((envelope) => ({ name: envelope.name, context: envelope.context, criteria: envelope.criteria, status: envelope.status, evidence: envelope.evidence, priority: envelope.priority })), null, 2)])),
  };
}

function newField(position: number): AdminField {
  return { id: `new-${Date.now()}-${position}`, key: `field-${position + 1}`, label: "New field", type: "NUMBER", unit: "", operator: "MAX", required: true, options: [], placeholder: "", position, status: "DRAFT" };
}
