"use client";

import { MediaAssetPicker } from "@/components/admin/pages/MediaAssetPicker";
import type { NewsArticleBlock } from "@/lib/news/schema";

const blockTypes: Record<NewsArticleBlock["type"], string> = {
  paragraph: "段落", heading2: "二级标题", heading3: "三级标题",
  bullets: "项目列表", quote: "引文", callout: "提示框", image: "图片",
};
const fieldClass = "mt-1 block w-full rounded-lg border border-neutral-300 p-2";

function newBlock(type: NewsArticleBlock["type"], id: string): NewsArticleBlock {
  if (type === "image") return { id, type, src: "", alt: "", caption: "" };
  if (type === "bullets") return { id, type, items: [""] };
  if (type === "quote") return { id, type, text: "", attribution: "" };
  if (type === "callout") return { id, type, text: "", title: "" };
  return { id, type, text: "" };
}

export function NewsBodyEditor({ blocks, onChange }: {
  blocks: NewsArticleBlock[];
  onChange(blocks: NewsArticleBlock[]): void;
}) {
  function replace(index: number, block: NewsArticleBlock) {
    onChange(blocks.map((item, position) => position === index ? block : item));
  }

  function move(index: number, delta: number) {
    const reordered = [...blocks];
    [reordered[index], reordered[index + delta]] = [reordered[index + delta], reordered[index]];
    onChange(reordered);
  }

  return <div className="mt-5 space-y-4">
    {blocks.map((block, index) => <fieldset key={block.id} className="space-y-3 rounded-lg border p-4 text-sm">
      <legend className="px-2 font-semibold">区块 {index + 1}</legend>
      <div className="flex flex-wrap items-end gap-3">
        <label>类型
          <select className={fieldClass} value={block.type} onChange={(event) => replace(index, newBlock(event.target.value as NewsArticleBlock["type"], block.id))}>
            {Object.entries(blockTypes).map(([type, label]) => <option key={type} value={type}>{label}</option>)}
          </select>
        </label>
        <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className="p-2 disabled:opacity-40">上移</button>
        <button type="button" disabled={index === blocks.length - 1} onClick={() => move(index, 1)} className="p-2 disabled:opacity-40">下移</button>
        <button type="button" onClick={() => onChange(blocks.filter((_, position) => position !== index))} className="p-2 text-red-700">删除</button>
      </div>
      {block.type === "image" ? <>
        <MediaAssetPicker kind="image" label="选择正文图片" onSelect={(asset) => replace(index, { ...block, src: asset.url, alt: asset.altText || block.alt })} />
        <label className="block">图片地址<input className={fieldClass} value={block.src} onChange={(e) => replace(index, { ...block, src: e.target.value })} /></label>
        <label className="block">图片 ALT<input className={fieldClass} value={block.alt} onChange={(e) => replace(index, { ...block, alt: e.target.value })} /></label>
        <label className="block">图片说明<input className={fieldClass} value={block.caption} onChange={(e) => replace(index, { ...block, caption: e.target.value })} /></label>
      </> : block.type === "bullets" ?
        <label className="block">列表内容（每行一条）<textarea className={fieldClass} rows={4} value={block.items.join("\n")} onChange={(e) => replace(index, { ...block, items: e.target.value.split("\n") })} /></label>
        : <>
          {block.type === "callout" ? <label className="block">提示标题<input className={fieldClass} value={block.title} onChange={(e) => replace(index, { ...block, title: e.target.value })} /></label> : null}
          <label className="block">文字<textarea className={fieldClass} rows={block.type.startsWith("heading") ? 2 : 5} value={block.text} onChange={(e) => replace(index, { ...block, text: e.target.value })} /></label>
          {block.type === "quote" ? <label className="block">引文来源<input className={fieldClass} value={block.attribution} onChange={(e) => replace(index, { ...block, attribution: e.target.value })} /></label> : null}
        </>}
    </fieldset>)}
    <button type="button" disabled={blocks.length >= 100} onClick={() => onChange([...blocks, newBlock("paragraph", crypto.randomUUID())])} className="rounded-lg border px-4 py-2 text-sm font-semibold">添加正文区块</button>
  </div>;
}
