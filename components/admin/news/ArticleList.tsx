"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type ArticleListRow = {
  id: string;
  version: number;
  title: string;
  category: string;
  author: string;
  cover: string;
  state: string;
  readMinutes: number;
  featured: boolean;
  date: string;
  updated: string;
};

export function ArticleList({ rows, mayEdit, mayPublish }: { rows: ArticleListRow[]; mayEdit: boolean; mayPublish: boolean }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function copy(id: string) {
    setBusy(true);
    try {
      const response = await fetch("/api/admin/news/copy", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "复制失败。");
      router.push(`/admin/news/${data.id}`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "复制失败。"); }
    finally { setBusy(false); }
  }

  async function bulk(action: "archive" | "restore" | "unpublish") {
    if (!selected.length || !window.confirm(`确认更新选中的 ${selected.length} 篇文章？`)) return;
    setBusy(true);
    const targets = rows.filter((row) => selected.includes(row.id));
    const outcomes = await Promise.allSettled(targets.map(async (row) => {
      const response = await fetch(`/api/admin/news/${row.id}/status`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, version: row.version }),
      });
      if (!response.ok) throw new Error((await response.json()).message);
    }));
    const failures = outcomes.flatMap((result, index) => result.status === "rejected" ? [targets[index].title] : []);
    setMessage(failures.length ? `成功 ${targets.length - failures.length} 篇。未更新：${failures.join("、")}。` : `已更新 ${targets.length} 篇文章。`);
    setSelected([]); setBusy(false); router.refresh();
  }

  return <div className="space-y-3">
    {mayPublish && selected.length ? <div className="flex flex-wrap items-center gap-3 text-sm">
      <span>已选 {selected.length} 篇</span>
      {([["archive", "移入回收站"], ["restore", "恢复草稿"], ["unpublish", "取消发布"]] as const).map(([action, label]) =>
        <button key={action} type="button" className="rounded border px-3 py-2" disabled={busy} onClick={() => void bulk(action)}>{label}</button>)}
    </div> : null}
    {message ? <p role="status" className="text-sm">{message}</p> : null}
    <div className="overflow-x-auto rounded-lg border bg-white">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-neutral-50 text-neutral-600"><tr>
          {mayPublish ? <th className="px-3 py-3"><input type="checkbox" aria-label="全选列表" checked={Boolean(rows.length && rows.every((row) => selected.includes(row.id)))} onChange={(event) => setSelected(event.target.checked ? rows.map((row) => row.id) : [])} /></th> : null}
          {["文章", "分类 / 作者", "状态", "发布时间 / 更新", "操作"].map((label) => <th scope="col" key={label} className="px-3 py-3">{label}</th>)}
        </tr></thead>
        <tbody>{rows.map((row) => <tr key={row.id} className="border-t">
          {mayPublish ? <td className="px-3 py-3"><input type="checkbox" aria-label={`选择 ${row.title}`} checked={selected.includes(row.id)} onChange={(event) => setSelected((values) => event.target.checked ? [...values, row.id] : values.filter((id) => id !== row.id))} /></td> : null}
          <td className="px-3 py-3"><div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {row.cover ? <img src={row.cover} alt="" width={64} height={44} loading="lazy" className="h-11 w-16 object-cover" /> : null}
            <div><p className="font-semibold">{row.title}</p><p className="text-xs text-neutral-600">{row.readMinutes} 分钟{row.featured ? " · 推荐" : ""}</p></div>
          </div></td>
          <td className="px-3 py-3">{row.category}<span className="block text-xs text-neutral-600">{row.author}</span></td>
          <td className="px-3 py-3">{row.state}</td>
          <td className="px-3 py-3">{row.date || "—"}<span className="block text-xs text-neutral-600">{row.updated}</span></td>
          <td className="px-3 py-3">
            {mayEdit ? <><Link href={`/admin/news/${row.id}`} className="font-semibold text-[#426600]">编辑</Link><button type="button" className="ml-3 font-semibold text-[#426600]" disabled={busy} onClick={() => void copy(row.id)}>复制</button></>
              : <Link href={`/admin/news/${row.id}/preview`} className="font-semibold text-[#426600]">预览</Link>}
          </td>
        </tr>)}</tbody>
      </table>
      {!rows.length ? <p className="p-6 text-center text-neutral-600">没有符合条件的文章。</p> : null}
    </div>
  </div>;
}
