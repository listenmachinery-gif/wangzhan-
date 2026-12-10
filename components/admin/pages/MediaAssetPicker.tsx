"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Film, FolderOpen, Image as ImageIcon, Search, X } from "lucide-react";

export type LibraryMediaKind = "image" | "video";

export type SelectedLibraryMedia = {
  id: string;
  url: string;
  altText: string;
  mimeType: string;
};

type MediaItem = {
  id: string;
  originalName: string;
  mimeType: string;
  altText: string | null;
  category: string | null;
  previewUrl: string | null;
};

type MediaResult = { items: MediaItem[]; nextCursor?: string | null; message?: string };

export function MediaAssetPicker({
  kind,
  onSelect,
  label = "从媒体资源库替换",
}: {
  kind: LibraryMediaKind;
  onSelect(asset: SelectedLibraryMedia): void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [items, setItems] = useState<MediaItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const requestIdRef = useRef(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async (search: string) => {
    const requestId = ++requestIdRef.current;
    setBusy(true);
    setError("");
    setItems([]);
    try {
      const collected = new Map<string, MediaItem>();
      const visitedCursors = new Set<string>();
      let nextCursor: string | null = null;

      do {
        const params = new URLSearchParams({ limit: "100", kind });
        if (search) params.set("query", search);
        if (nextCursor) params.set("cursor", nextCursor);
        const response = await fetch("/api/admin/media?" + params.toString(), { cache: "no-store" });
        const data = await response.json() as MediaResult;
        if (!response.ok) throw new Error(data.message || "无法读取媒体资源，请检查媒体读取权限。");
        if (requestIdRef.current !== requestId) return;
        for (const item of data.items) collected.set(item.id, item);
        setItems(Array.from(collected.values()));

        const candidate = data.nextCursor ?? null;
        if (!candidate || visitedCursors.has(candidate)) {
          nextCursor = null;
        } else {
          visitedCursors.add(candidate);
          nextCursor = candidate;
        }
      } while (nextCursor);
    } catch (cause) {
      if (requestIdRef.current !== requestId) return;
      setError(cause instanceof Error ? cause.message : "媒体资源读取失败");
    } finally {
      if (requestIdRef.current === requestId) setBusy(false);
    }
  }, [kind]);

  useEffect(() => {
    if (!open) return;
    void load("");
    return () => {
      requestIdRef.current += 1;
    };
  }, [open, load]);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    searchRef.current?.focus();
    return () => trigger?.focus();
  }, [open]);

  function handleDialogKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ) ?? []);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = query.trim();
    setAppliedQuery(next);
    void load(next);
  }

  function choose(item: MediaItem) {
    // Persist a stable, site-relative media path, NEVER an expiring signed preview URL.
    // /api/media/[id] already redirects to a fresh storage URL on each request.
    onSelect({
      id: item.id,
      url: "/api/media/" + encodeURIComponent(item.id),
      altText: item.altText ?? "",
      mimeType: item.mimeType,
    });
    setOpen(false);
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => { setOpen(true); setQuery(""); setAppliedQuery(""); }}
        className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 px-3 py-2 text-xs font-semibold transition hover:border-[#76B900]"
      >
        <FolderOpen size={15} aria-hidden />
        {label}
      </button>
      {open ? (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={kind === "video" ? "选择媒体库视频" : "选择媒体库图片"}
          onKeyDown={handleDialogKeyDown}
          className="fixed inset-0 z-[100] grid place-items-center bg-black/65 p-3"
        >
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b p-4">
              <div>
                <h2 className="text-lg font-semibold">从媒体资源库选择{kind === "video" ? "视频" : "图片"}</h2>
                <p className="mt-1 text-xs text-neutral-500">选择后自动填写稳定媒体地址。不会改变原文件，也不会删除原有素材。</p>
              </div>
              <button type="button" aria-label="关闭媒体选择" onClick={() => setOpen(false)} className="rounded p-2 hover:bg-neutral-100">
                <X size={20} />
              </button>
            </header>
            <form onSubmit={onSearch} className="flex gap-2 border-b p-4">
              <label className="sr-only" htmlFor="page-media-search">搜索媒体</label>
              <input ref={searchRef} id="page-media-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索文件名、分类、替代文字" className="min-w-0 flex-1 rounded border border-neutral-300 px-3 py-2 text-sm" />
              <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded bg-[#76B900] px-4 text-sm font-semibold disabled:opacity-50"><Search size={15} />搜索</button>
            </form>
            <div className="overflow-y-auto p-4">
              {error ? <p role="alert" className="mb-3 rounded border border-red-200 p-3 text-sm text-red-700">{error}</p> : null}
              {items.length ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {items.map((asset) => (
                    <button
                      type="button"
                      key={asset.id}
                      onClick={() => choose(asset)}
                      className="min-w-0 rounded border border-neutral-200 bg-white p-2 text-left transition hover:border-[#76B900] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#76B900]"
                    >
                      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded bg-neutral-100">
                        {asset.previewUrl && asset.mimeType.startsWith("image/") ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={asset.previewUrl} alt={asset.altText ?? asset.originalName} className="h-full w-full object-contain" />
                        ) : asset.previewUrl && asset.mimeType.startsWith("video/") ? (
                          <video src={asset.previewUrl} preload="metadata" muted playsInline className="h-full w-full object-contain" />
                        ) : kind === "image" ? <ImageIcon size={28} className="text-neutral-400" /> : <Film size={28} className="text-neutral-400" />}
                      </div>
                      <p className="mt-2 truncate text-xs font-semibold" title={asset.originalName}>{asset.originalName}</p>
                      <p className="truncate text-xs text-neutral-500">{asset.category ?? asset.mimeType}</p>
                    </button>
                  ))}
                </div>
              ) : !busy && !error ? <p className="py-16 text-center text-sm text-neutral-500">当前条件下没有可用素材。请先在“媒体资源”上传图片或视频。</p> : null}
              {busy ? <p role="status" className="py-4 text-center text-sm text-neutral-500">正在读取全部媒体资源…已加载 {items.length} 项</p> : null}
              {!busy && !error && items.length ? <p className="pt-4 text-center text-xs text-neutral-500">已显示全部 {items.length} 项{appliedQuery ? "搜索结果" : "媒体资源"}</p> : null}
            </div>
            <footer className="border-t p-3 text-right text-xs text-neutral-500">选中素材后，在页面设计器中保存草稿并发布才能更新前台。</footer>
          </div>
        </div>
      ) : null}
    </>
  );
}
