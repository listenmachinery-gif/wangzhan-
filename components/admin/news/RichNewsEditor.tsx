"use client";

import { Extension, Node, type Editor, type JSONContent } from "@tiptap/core";
import { EditorContent, NodeViewWrapper, ReactNodeViewRenderer, useEditor, useEditorState, type NodeViewProps } from "@tiptap/react";
import { Plugin } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { TableKit } from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import { Markdown } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";
import { useRef, useState, type ClipboardEvent, type DragEvent } from "react";

import { MediaAssetPicker } from "@/components/admin/pages/MediaAssetPicker";
import { youtubeVideoId, type NewsImage, type NewsRichNode, type NewsWidget } from "@/lib/news/rich-content";
import type { NewsArticleBlock } from "@/lib/news/schema";

declare module "@tiptap/core" {
  interface Storage {
    newsWidget: { products: NewsProductOption[] };
  }
}

export type NewsProductOption = { id: string; name: string };
const button = "rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold hover:border-[#80C900] disabled:opacity-40";
const field = "mt-1 w-full rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm";
const editorStyles = "min-h-72 space-y-4 break-words bg-white p-5 text-base leading-7 outline-none [&_h2]:text-3xl [&_h3]:text-2xl [&_h4]:text-xl [&_h2]:font-bold [&_h3]:font-bold [&_h4]:font-bold [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_a]:underline [&_table]:w-full [&_td]:border [&_th]:border [&_td]:p-2 [&_th]:p-2";

function imageFromAsset(asset: { url: string; altText: string; originalName?: string; width?: number | null; height?: number | null }): NewsImage {
  return { src: asset.url, alt: asset.altText, fileName: asset.originalName, pixelWidth: asset.width ?? undefined, pixelHeight: asset.height ?? undefined };
}

function ImageFields({ image, change, replace }: { image: NewsImage; change(value: NewsImage): void; replace(value: NewsImage): void }) {
  return <div className="space-y-2 rounded border bg-white p-3">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {/^(\/[^/\\]|https:\/\/)/.test(image.src) ? <img src={image.src} alt={image.alt} className="max-h-44 w-full object-contain" /> : null}
    <MediaAssetPicker kind="image" label="从媒体库替换" onSelect={(asset) => replace(imageFromAsset(asset))} />
    <div className="grid gap-2 sm:grid-cols-2">
      {([["src", "图片地址"], ["fileName", "文件名"], ["alt", "ALT"], ["title", "图片标题"], ["caption", "图片说明"], ["credit", "图片来源"], ["href", "跳转链接"]] as const).map(([key, label]) =>
        <label key={key} className="text-xs">{label}<input className={field} value={image[key] ?? ""} onChange={(event) => change({ ...image, [key]: key === "href" && !event.target.value ? undefined : event.target.value })} /></label>
      )}
      <label className="text-xs">显示宽度（%）<input type="number" min="10" max="100" className={field} value={image.width ?? 100} onChange={(event) => change({ ...image, width: Number(event.target.value) })} /></label>
      <label className="text-xs">对齐<select className={field} value={image.alignment ?? "center"} onChange={(event) => change({ ...image, alignment: event.target.value as NewsImage["alignment"] })}><option value="left">左</option><option value="center">居中</option><option value="right">右</option></select></label>
      <label className="text-xs">比例<select className={field} value={image.ratio ?? "original"} onChange={(event) => change({ ...image, ratio: event.target.value as NewsImage["ratio"] })}><option value="original">原始比例</option><option>16:9</option><option>3:2</option><option>1:1</option></select></label>
    </div>
    <div className="flex flex-wrap gap-4 text-xs">
      <label><input type="checkbox" checked={image.lightbox ?? false} onChange={(e) => change({ ...image, lightbox: e.target.checked })} /> 点击放大</label>
      <label><input type="checkbox" checked={image.newTab ?? false} onChange={(e) => change({ ...image, newTab: e.target.checked })} /> 在新标签打开链接</label>
    </div>
  </div>;
}

function WidgetView({ node, updateAttributes, deleteNode, getPos, editor }: NodeViewProps) {
  const widget = node.attrs.widget as NewsWidget | null;
  if (!widget) return <NodeViewWrapper />;
  const change = (value: NewsWidget) => updateAttributes({ widget: value });
  const patchImage = (current: NewsImage, replacement: NewsImage) => ({ ...current, ...replacement, alt: replacement.alt || current.alt });

  return <NodeViewWrapper as="section" contentEditable={false} className="rounded-lg border border-neutral-300 bg-neutral-50 p-3">
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <span data-drag-handle draggable className="cursor-grab rounded border bg-white px-2 text-sm" title="拖动区块">⠿</span>
      <strong className="mr-auto text-sm">{{ image: "图片", gallery: "图组", video: "YouTube", cta: "行动按钮", callout: "提示框", faq: "常见问题", product: "产品推荐" }[widget.kind]}</strong>
      <button type="button" className={button} onClick={() => { const pos = getPos(); if (pos !== undefined) moveBlock(editor, -1, pos); }}>上移</button>
      <button type="button" className={button} onClick={() => { const pos = getPos(); if (pos !== undefined) moveBlock(editor, 1, pos); }}>下移</button>
      <button type="button" className={button} onClick={() => { const pos = getPos(); if (pos !== undefined) editor.commands.insertContentAt(pos + node.nodeSize, node.toJSON()); }}>复制</button>
      <button type="button" className={button} onClick={deleteNode}>删除</button>
    </div>
    {widget.kind === "image" ? <ImageFields image={widget.image} change={(image) => change({ ...widget, image })} replace={(image) => change({ ...widget, image: patchImage(widget.image, image) })} /> : null}
    {widget.kind === "gallery" ? <div className="space-y-2">
      <label className="text-xs">布局<select className={field} value={widget.layout} onChange={(e) => change({ ...widget, layout: e.target.value as typeof widget.layout })}>
        <option value="two">双图并排</option><option value="three">三图并排</option><option value="gallery">画廊</option><option value="image-left">左图右文</option><option value="image-right">左文右图</option>
      </select></label>
      {widget.layout.startsWith("image-") ? <label className="text-xs">图旁文字<textarea className={field} value={widget.text ?? ""} onChange={(e) => change({ ...widget, text: e.target.value })} /></label> : null}
      {widget.images.map((image, index) => <div key={index}>
        <ImageFields image={image} change={(value) => change({ ...widget, images: widget.images.map((item, i) => i === index ? value : item) })} replace={(value) => change({ ...widget, images: widget.images.map((item, i) => i === index ? patchImage(item, value) : item) })} />
        <div className="mt-1 flex flex-wrap gap-2">
          <button type="button" className={button} disabled={index === 0} onClick={() => change(moveGalleryImage(widget, index, -1))}>上移该图</button>
          <button type="button" className={button} disabled={index === widget.images.length - 1} onClick={() => change(moveGalleryImage(widget, index, 1))}>下移该图</button>
          <button type="button" className={button} disabled={(widget.images.length > 1 || Boolean(widget.text)) && editor.state.doc.childCount >= 100} onClick={() => {
            const pos = getPos();
            if (pos === undefined) return;
            const images = widget.images.filter((_, i) => i !== index);
            const standalone = node.type.create({ widget: { kind: "image", image } });
            const remaining = images.length
              ? node.type.create({ widget: { ...widget, images } })
              : widget.text ? editor.schema.nodes.paragraph.create(null, editor.schema.text(widget.text)) : null;
            const replacement = remaining ? [remaining, standalone] : standalone;
            editor.view.dispatch(editor.state.tr.replaceWith(pos, pos + node.nodeSize, replacement));
          }}>移出图组</button>
          <button type="button" className={button} onClick={() => {
            if (widget.images.length > 1) {
              change({ ...widget, images: widget.images.filter((_, i) => i !== index) });
            } else if (widget.text) {
              const pos = getPos();
              if (pos !== undefined) editor.view.dispatch(editor.state.tr.replaceWith(
                pos, pos + node.nodeSize, editor.schema.nodes.paragraph.create(null, editor.schema.text(widget.text)),
              ));
            } else {
              deleteNode();
            }
          }}>移除该图</button>
        </div>
      </div>)}
      {widget.images.length < 12 ? <MediaAssetPicker kind="image" label="添加组内图片" onSelect={(asset) => change({ ...widget, images: [...widget.images, imageFromAsset(asset)] })} /> : null}
    </div> : null}
    {widget.kind === "video" ? <>
      <label className="text-xs">YouTube ID<input className={field} value={widget.videoId} onChange={(e) => change({ ...widget, videoId: youtubeVideoId(e.target.value) ?? e.target.value })} /></label>
      <label className="text-xs">视频标题<input className={field} value={widget.title} onChange={(e) => change({ ...widget, title: e.target.value })} /></label>
    </> : null}
    {widget.kind === "cta" || widget.kind === "callout" ? <label className="text-xs">标题<input className={field} value={widget.title} onChange={(e) => change({ ...widget, title: e.target.value })} /></label> : null}
    {widget.kind === "cta" ? <label className="text-xs">链接<input className={field} value={widget.href} onChange={(e) => change({ ...widget, href: e.target.value })} /></label> : null}
    {widget.kind === "callout" ? <label className="text-xs">内容<textarea className={field} value={widget.text} onChange={(e) => change({ ...widget, text: e.target.value })} /></label> : null}
    {widget.kind === "faq" ? <div className="space-y-2">{widget.items.map((item, index) => <div key={index} className="rounded border p-2">
      <label className="text-xs">问题<input className={field} value={item.question} onChange={(e) => change({ ...widget, items: widget.items.map((q, i) => i === index ? { ...q, question: e.target.value } : q) })} /></label>
      <label className="text-xs">回答<textarea className={field} value={item.answer} onChange={(e) => change({ ...widget, items: widget.items.map((q, i) => i === index ? { ...q, answer: e.target.value } : q) })} /></label>
      <button type="button" className={button} onClick={() => change({ ...widget, items: widget.items.filter((_, i) => i !== index) })}>移除问答</button>
    </div>)}<button type="button" className={button} onClick={() => change({ ...widget, items: [...widget.items, { question: "", answer: "" }] })}>添加问答</button></div> : null}
    {widget.kind === "product" ? <label className="text-xs">产品<select className={field} value={widget.productId} onChange={(e) => change({ ...widget, productId: e.target.value })}>
      <option value="">请选择产品</option>{editor.storage.newsWidget.products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
    </select></label> : null}
  </NodeViewWrapper>;
}

function moveGalleryImage(widget: Extract<NewsWidget, { kind: "gallery" }>, index: number, direction: -1 | 1) {
  const images = [...widget.images];
  const destination = index + direction;
  [images[index], images[destination]] = [images[destination], images[index]];
  return { ...widget, images };
}

function widgetExtension(products: NewsProductOption[]) {
  return Node.create({
    name: "newsWidget", group: "block", atom: true, draggable: true,
    addStorage: () => ({ products }),
    addAttributes: () => ({ widget: { default: null, rendered: false } }),
    renderHTML: () => ["div", { "data-news-widget": "true" }],
    addNodeView: () => ReactNodeViewRenderer(WidgetView),
  });
}

const Anchors = Extension.create({
  name: "newsAnchors",
  addGlobalAttributes: () => [{ types: ["heading"], attributes: { id: { default: null, parseHTML: () => null } } }],
  addProseMirrorPlugins: () => [new Plugin({
    appendTransaction(transactions, _oldState, state) {
      if (!transactions.some((transaction) => transaction.docChanged)) return null;
      const ids = new Set<string>();
      const transaction = state.tr;
      state.doc.descendants((node, pos) => {
        if (node.type.name !== "heading") return;
        let id = node.attrs.id;
        if (!id || ids.has(id)) {
          id = `section-${crypto.randomUUID()}`;
          transaction.setNodeMarkup(pos, undefined, { ...node.attrs, id });
        }
        ids.add(id);
      });
      return transaction.docChanged ? transaction : null;
    },
  })],
});

function gapButtons(open: (position: number) => void) {
  return Extension.create({
    name: "newsBlockGaps",
    addProseMirrorPlugins: () => [new Plugin({
      props: {
        decorations(state) {
          const decorations: Decoration[] = [];
          const add = (pos: number) => decorations.push(Decoration.widget(pos, () => {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = "+";
            button.className = "my-1 rounded-sm border border-neutral-200 px-2 text-sm leading-5 text-neutral-600 hover:border-[#80C900]";
            button.setAttribute("aria-label", "在此处插入区块");
            button.addEventListener("mousedown", (event) => event.preventDefault());
            button.addEventListener("click", () => open(pos));
            return button;
          }, { side: -1 }));
          state.doc.forEach((_node, pos) => add(pos));
          add(state.doc.content.size);
          return DecorationSet.create(state.doc, decorations);
        },
      },
    })],
  });
}

const textContent = (text: string): JSONContent[] => text ? [{ type: "text", text }] : [];
const paragraph = (text: string): JSONContent => ({ type: "paragraph", content: textContent(text) });

export function legacyToRich(blocks: NewsArticleBlock[]): JSONContent {
  return { type: "doc", content: blocks.map((item): JSONContent => {
    switch (item.type) {
      case "heading2": case "heading3": return { type: "heading", attrs: { level: item.type === "heading2" ? 2 : 3, id: item.id }, content: textContent(item.text) };
      case "image": return { type: "newsWidget", attrs: { widget: { kind: "image", image: { src: item.src, alt: item.alt, caption: item.caption } } } };
      case "quote": return { type: "blockquote", content: [paragraph(item.text), ...(item.attribution ? [paragraph(`— ${item.attribution}`)] : [])] };
      case "bullets": return { type: "bulletList", content: item.items.map((text) => ({ type: "listItem", content: [paragraph(text)] })) };
      case "callout": return { type: "newsWidget", attrs: { widget: { kind: "callout", title: item.title, text: item.text } } };
      default: return paragraph(item.text === "Write the article introduction here." ? "" : item.text);
    }
  }) };
}

function moveBlock(editor: Editor, direction: -1 | 1, position = editor.state.selection.from) {
  const rows: { position: number; node: typeof editor.state.doc }[] = [];
  editor.state.doc.forEach((node, offset) => rows.push({ node, position: offset }));
  const index = rows.findIndex((row) => row.position <= position && position < row.position + row.node.nodeSize);
  if (index < 0 || !rows[index + direction]) return;
  const [first, second] = rows.slice(Math.min(index, index + direction), Math.max(index, index + direction) + 1);
  if (!first || !second) return;
  const tr = editor.state.tr.replaceWith(first.position, second.position + second.node.nodeSize, [second.node, first.node]);
  editor.view.dispatch(tr);
}

function activeBlock(editor: Editor) {
  const position = editor.state.selection.from;
  let result: { pos: number; node: typeof editor.state.doc } | undefined;
  editor.state.doc.forEach((node, pos) => {
    if (pos <= position && position < pos + node.nodeSize) result = { pos, node };
  });
  return result;
}

function insertWidget(editor: Editor, widget: NewsWidget, position = editor.state.selection.from) {
  const doc = editor.state.doc;
  const cursor = doc.resolve(Math.min(Math.max(position, 0), doc.content.size));
  const value = { type: "newsWidget", attrs: { widget: JSON.parse(JSON.stringify(widget)) } };
  if (cursor.depth === 1 && cursor.parent.type.name === "paragraph" && cursor.parentOffset > 0 && cursor.parentOffset < cursor.parent.content.size) {
    const left = cursor.parent.cut(0, cursor.parentOffset);
    const right = cursor.parent.cut(cursor.parentOffset);
    const node = editor.schema.nodeFromJSON(value);
    editor.view.dispatch(editor.state.tr.replaceWith(cursor.before(1), cursor.after(1), [left, node, right]));
    return;
  }
  const insertion = cursor.depth ? (cursor.parentOffset === 0 ? cursor.before(1) : cursor.after(1)) : cursor.pos;
  editor.chain().focus().insertContentAt(insertion, value).run();
}

const basicWidgets: Record<string, NewsWidget> = {
  image: { kind: "image", image: { src: "", alt: "" } },
  two: { kind: "gallery", layout: "two", images: [] },
  three: { kind: "gallery", layout: "three", images: [] },
  gallery: { kind: "gallery", layout: "gallery", images: [] },
  "image-left": { kind: "gallery", layout: "image-left", images: [] },
  "image-right": { kind: "gallery", layout: "image-right", images: [] },
  video: { kind: "video", videoId: "", title: "" },
  cta: { kind: "cta", title: "Talk to an Engineer", href: "/contact" },
  callout: { kind: "callout", title: "", text: "" },
  faq: { kind: "faq", items: [{ question: "", answer: "" }] },
  product: { kind: "product", productId: "" },
};
const widgetLabels: Record<string, string> = {
  image: "图片", two: "双图", three: "三图", gallery: "画廊", "image-left": "左图右文", "image-right": "左文右图",
  video: "YouTube", cta: "CTA", callout: "提示框", faq: "FAQ", product: "产品卡片",
};

export function RichNewsEditor({ initial, products, onChange, onUploading }: {
  initial: JSONContent;
  products: NewsProductOption[];
  onChange(value: NewsRichNode): void;
  onUploading(value: boolean): void;
}) {
  const position = useRef<number | null>(null);
  const uploading = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [menu, setMenu] = useState(false);
  const [markdown, setMarkdown] = useState<string | null>(null);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, code: false, codeBlock: false, link: { openOnClick: false, defaultProtocol: "https" } }),
      TableKit.configure({ table: { resizable: false } }),
      TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "center", "right"] }),
      Markdown, Anchors, widgetExtension(products), gapButtons((pos) => { position.current = pos; setMenu(true); }),
    ],
    content: initial,
    editorProps: {
      attributes: { class: editorStyles, "aria-label": "文章正文编辑器", role: "textbox", "aria-multiline": "true" },
      transformPastedHTML: (html) => html.replace(/<(\/?)(?:h1)(?=[\s>])/gi, "<$1h2"),
    },
    onUpdate: ({ editor }) => onChange(editor.getJSON() as NewsRichNode),
    onTransaction: ({ transaction }) => {
      if (position.current !== null && transaction.docChanged) position.current = transaction.mapping.map(position.current);
    },
  });
  const active = useEditorState({ editor, selector: ({ editor }) => ({
    bold: editor?.isActive("bold"), italic: editor?.isActive("italic"), underline: editor?.isActive("underline"), strike: editor?.isActive("strike"),
  }) });

  async function upload(file: File, target: number) {
    if (!editor || uploading.current) return;
    uploading.current = true; position.current = target; onUploading(true); setError("");
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("altText", file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
      form.set("usage", "EDITORIAL_IMAGE");
      form.set("category", "News");
      const response = await fetch("/api/admin/media", { method: "POST", body: form });
      const asset = await response.json();
      if (!response.ok || typeof asset.id !== "string") throw new Error(asset.message || "上传失败，请重试。");
      insertWidget(editor, { kind: "image", image: imageFromAsset({ ...asset, url: `/api/media/${encodeURIComponent(asset.id)}` }) }, position.current ?? target);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "上传失败，请重试。");
    } finally {
      position.current = null; uploading.current = false; onUploading(false);
    }
  }

  if (!editor) return <p className="p-4 text-sm">正在加载编辑器…</p>;
  function addWidget(value: NewsWidget) {
    if (!editor) return;
    const insertion = position.current ?? editor.state.selection.from;
    position.current = null;
    insertWidget(editor, value, insertion);
    setMenu(false);
  }
  function handleImage(event: ClipboardEvent | DragEvent) {
    if (!editor) return;
    const isDrop = "dataTransfer" in event;
    const files = isDrop ? event.dataTransfer.files : event.clipboardData.files;
    const file = Array.from(files).find((value) => /^image\/(jpeg|png|webp|avif)$/.test(value.type));
    if (!file) return;
    event.preventDefault();
    const hit = isDrop ? editor.view.posAtCoords({ left: event.clientX, top: event.clientY }) : null;
    void upload(file, hit?.pos ?? editor.state.selection.from);
  }

  return <div className="rounded-lg border">
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1.5 rounded-t-lg border-b bg-neutral-50 p-2" role="toolbar" aria-label="正文工具栏">
      <button type="button" className={button} onClick={() => { position.current = null; setMenu(!menu); }} aria-expanded={menu}>＋ 插入</button>
      {[2, 3, 4].map((level) => <button key={level} type="button" className={button} onClick={() => editor.chain().focus().toggleHeading({ level: level as 2 | 3 | 4 }).run()}>H{level}</button>)}
      <button type="button" className={button} onClick={() => editor.chain().focus().setParagraph().run()}>段落</button>
      <button type="button" className={button} aria-pressed={active?.bold ?? false} onClick={() => editor.chain().focus().toggleBold().run()}>粗体</button>
      <button type="button" className={button} aria-pressed={active?.italic ?? false} onClick={() => editor.chain().focus().toggleItalic().run()}>斜体</button>
      <button type="button" className={button} aria-pressed={active?.underline ?? false} onClick={() => editor.chain().focus().toggleUnderline().run()}>下划线</button>
      <button type="button" className={button} aria-pressed={active?.strike ?? false} onClick={() => editor.chain().focus().toggleStrike().run()}>删除线</button>
      <button type="button" className={button} onClick={() => editor.chain().focus().toggleBulletList().run()}>无序列表</button>
      <button type="button" className={button} onClick={() => editor.chain().focus().toggleOrderedList().run()}>有序列表</button>
      <button type="button" className={button} onClick={() => editor.chain().focus().toggleBlockquote().run()}>引用</button>
      <button type="button" className={button} onClick={() => editor.chain().focus().setHorizontalRule().run()}>分割线</button>
      <button type="button" className={button} onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>表格</button>
      <button type="button" className={button} onClick={() => editor.chain().focus().addRowAfter().run()}>加行</button>
      <button type="button" className={button} onClick={() => editor.chain().focus().addColumnAfter().run()}>加列</button>
      <button type="button" className={button} onClick={() => {
        const href = window.prompt("输入 HTTPS 或站内链接，留空移除链接", editor.getAttributes("link").href ?? "");
        if (href === null) return;
        if (href) editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
        else editor.chain().focus().extendMarkRange("link").unsetLink().run();
      }}>链接</button>
      <select aria-label="文字对齐" className={button} value="" onChange={(e) => editor.chain().focus().setTextAlign(e.target.value).run()}><option value="" disabled>对齐</option><option value="left">左</option><option value="center">居中</option><option value="right">右</option></select>
      <button type="button" className={button} onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}>清除格式</button>
      <button type="button" className={button} onClick={() => editor.chain().focus().undo().run()}>撤销</button>
      <button type="button" className={button} onClick={() => editor.chain().focus().redo().run()}>重做</button>
      <button type="button" className={button} onClick={() => moveBlock(editor, -1)}>上移区块</button>
      <button type="button" className={button} onClick={() => moveBlock(editor, 1)}>下移区块</button>
      <button type="button" className={button} onClick={() => { const block = activeBlock(editor); if (block) editor.commands.insertContentAt(block.pos + block.node.nodeSize, block.node.toJSON()); }}>复制区块</button>
      <button type="button" className={button} onClick={() => { const block = activeBlock(editor); if (block) editor.commands.deleteRange({ from: block.pos, to: block.pos + block.node.nodeSize }); }}>删除区块</button>
      <button type="button" className={button} onClick={() => setMarkdown(markdown === null ? "" : null)}>导入 Markdown</button>
    </div>
    {menu ? <div className="flex flex-wrap gap-2 border-b p-3">
      <button type="button" className={button} onClick={() => { editor.chain().focus().insertContentAt(position.current ?? editor.state.selection.from, { type: "paragraph" }).run(); position.current = null; setMenu(false); }}>段落</button>
      {Object.entries(widgetLabels).map(([key, label]) => <button key={key} type="button" className={button} onClick={() => addWidget(basicWidgets[key])}>{label}</button>)}
      <MediaAssetPicker kind="image" label="从媒体库插图" onSelect={(asset) => addWidget({ kind: "image", image: imageFromAsset(asset) })} />
      <button type="button" className={button} onClick={() => { position.current ??= editor.state.selection.from; input.current?.click(); }}>上传并插图</button>
    </div> : null}
    <input ref={input} hidden type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e) => {
      const file = e.target.files?.[0];
      if (file) void upload(file, position.current ?? editor.state.selection.from);
      e.target.value = "";
    }} />
    {markdown !== null ? <div className="border-b p-3">
      <label className="text-sm">粘贴 Markdown<textarea className={field} rows={6} value={markdown} onChange={(e) => setMarkdown(e.target.value)} /></label>
      <button type="button" className={button} onClick={() => {
        editor.chain().focus().insertContent(markdown, { contentType: "markdown" }).run();
        setMarkdown(null);
      }}>插入 Markdown</button>
    </div> : null}
    {error ? <p role="alert" className="p-3 text-sm text-red-700">{error}</p> : null}
    <div className="overflow-x-auto" onPasteCapture={handleImage} onDropCapture={handleImage} onKeyDownCapture={(event) => {
      const cursor = editor.state.selection.$from;
      const preceding = cursor.parent.textBetween(Math.max(cursor.parentOffset - 1, 0), cursor.parentOffset);
      if (event.key === "/" && (event.target as HTMLElement).isContentEditable && (!preceding || /\s/.test(preceding))) {
        event.preventDefault(); position.current = null; setMenu(true);
      }
    }}>
      <EditorContent editor={editor} />
    </div>
  </div>;
}
