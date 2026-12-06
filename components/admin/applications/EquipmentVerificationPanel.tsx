"use client";

import { useState } from "react";

type Candidate = {
  id: string; equipmentNameEn: string; processCode: string; verificationStatus: "DRAFT" | "VERIFIED" | "DISABLED";
  catalogProductId: string | null; catalogModelId: string | null; notes: string | null; updatedAt: string;
  catalogProduct: { id: string; name: string; slug: string; status?: string } | null;
  catalogModel: { id: string; name: string; active?: boolean; productId?: string } | null;
  step: { process: { code: string; nameEn: string } };
  membership: { id: string; sourceNameEn: string; industry: { nameEn: string; slug: string } };
};
type ProductOption = { id: string; name: string; slug: string; models: Array<{ id: string; name: string; active: boolean }> };

export function EquipmentVerificationPanel({ initial, products, canWrite }: { initial: { items: Candidate[]; total: number; page: number; limit: number; pages: number }; products: ProductOption[]; canWrite: boolean }) {
  const [items, setItems] = useState(initial.items);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  function patch(id: string, change: Partial<Candidate>) { setItems((current) => current.map((item) => item.id === id ? { ...item, ...change } : item)); }
  async function save(item: Candidate) {
    setError(""); setMessage("");
    if (item.verificationStatus === "VERIFIED" && !item.catalogProductId && !item.catalogModelId) { setError("核验为在售设备前，必须关联真实在售产品或型号。"); return; }
    setBusyId(item.id);
    try {
      const response = await fetch("/api/admin/applications/equipment", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: item.id, updatedAt: item.updatedAt, verificationStatus: item.verificationStatus, catalogProductId: item.catalogProductId, catalogModelId: item.catalogModelId, notes: item.notes ?? "" }) });
      const result = await response.json() as Candidate & { message?: string; details?: string[] };
      if (!response.ok) throw new Error(result.details?.join(" ") || result.message || "保存失败");
      setItems((current) => current.map((candidate) => candidate.id === item.id ? { ...candidate, ...result } : candidate));
      setMessage(`已保存 ${item.equipmentNameEn} 的核验状态。`);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "保存失败"); }
    finally { setBusyId(null); }
  }
  return <section className="space-y-4">
    <div className="rounded-admin-lg border border-admin-border bg-white p-5 shadow-admin-sm"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-semibold">候选设备核验</h2><p className="mt-1 text-sm text-admin-muted">共 {initial.total} 条候选映射。未核验设备不会作为 ZYRON 在售型号公开展示。</p></div><form className="flex gap-2"><input type="hidden" name="view" value="equipment" /><input name="equipmentQuery" aria-label="搜索候选设备" placeholder="设备、工序" className="h-10 rounded-admin-sm border border-admin-border px-3 text-sm" /><button className="rounded-admin-sm bg-graphite-950 px-4 text-sm font-semibold text-white">搜索</button></form></div></div>
    {error ? <p role="alert" className="rounded-admin-sm border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p> : null}
    {message ? <p role="status" className="rounded-admin-sm border border-lime-200 bg-lime-50 px-4 py-3 text-sm font-semibold text-lime-800">{message}</p> : null}
    <div className="space-y-3">{items.map((item) => {
      const product = products.find((entry) => entry.id === item.catalogProductId);
      return <article key={item.id} className="rounded-admin-lg border border-admin-border bg-white p-5 shadow-admin-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{item.equipmentNameEn}</h3><p className="mt-1 text-xs text-admin-muted">{item.membership.industry.nameEn} · {item.membership.sourceNameEn} · {item.step.process.nameEn}</p></div><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.verificationStatus === "VERIFIED" ? "bg-lime-100 text-lime-800" : item.verificationStatus === "DISABLED" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"}`}>{item.verificationStatus === "VERIFIED" ? "已核验" : item.verificationStatus === "DISABLED" ? "不展示" : "候选"}</span></div><div className="mt-4 grid gap-3 md:grid-cols-4">
        <label className="grid gap-1.5 text-xs font-semibold text-admin-muted">核验状态<select disabled={!canWrite} aria-label={`核验状态 ${item.equipmentNameEn}`} value={item.verificationStatus} onChange={(event) => patch(item.id, { verificationStatus: event.target.value as Candidate["verificationStatus"] })} className="h-10 rounded-admin-sm border border-admin-border px-3 text-sm"><option value="DRAFT">候选，前台隐藏在售身份</option><option value="VERIFIED">已核验</option><option value="DISABLED">禁用</option></select></label>
        <label className="grid gap-1.5 text-xs font-semibold text-admin-muted">关联产品<select disabled={!canWrite} aria-label={`关联产品 ${item.equipmentNameEn}`} value={item.catalogProductId ?? ""} onChange={(event) => patch(item.id, { catalogProductId: event.target.value || null, catalogModelId: null })} className="h-10 rounded-admin-sm border border-admin-border px-3 text-sm"><option value="">未关联</option>{products.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select></label>
        <label className="grid gap-1.5 text-xs font-semibold text-admin-muted">关联型号<select disabled={!canWrite || !product} aria-label={`关联型号 ${item.equipmentNameEn}`} value={item.catalogModelId ?? ""} onChange={(event) => patch(item.id, { catalogModelId: event.target.value || null })} className="h-10 rounded-admin-sm border border-admin-border px-3 text-sm"><option value="">未关联</option>{product?.models.filter((model) => model.active).map((model) => <option key={model.id} value={model.id}>{model.name}</option>)}</select></label>
        <label className="grid gap-1.5 text-xs font-semibold text-admin-muted">内部核验备注<input disabled={!canWrite} aria-label={`核验备注 ${item.equipmentNameEn}`} value={item.notes ?? ""} onChange={(event) => patch(item.id, { notes: event.target.value })} className="h-10 rounded-admin-sm border border-admin-border px-3 text-sm" /></label>
      </div>{canWrite ? <div className="mt-4 flex justify-end"><button disabled={busyId === item.id} type="button" aria-label={`保存核验 ${item.equipmentNameEn}`} onClick={() => void save(item)} className="rounded-admin-sm bg-ignition px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">保存核验</button></div> : null}</article>;
    })}</div>
  </section>;
}
