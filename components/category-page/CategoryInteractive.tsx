"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronDown, X } from "lucide-react";

export function CategoryStickyNav({ links, quoteLabel, stickyOffset }: { links: Array<{ anchorId: string; label: string }>; quoteLabel: string; stickyOffset: number }) {
  const [activeId, setActiveId] = useState(links[0]?.anchorId ?? "");
  useEffect(() => {
    const elements = links.map((link) => document.getElementById(link.anchorId)).filter((element): element is HTMLElement => Boolean(element));
    if (!elements.length || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target.id) setActiveId(visible.target.id);
    }, { rootMargin: `-${stickyOffset + 72}px 0px -65% 0px`, threshold: [0, .1, .3] });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [links, stickyOffset]);
  return <div className="categoryPageSection sticky z-40 border-b border-neutral-200 bg-white/95 backdrop-blur" style={{ top: stickyOffset }}><div className="categoryPageShell flex min-h-16 items-center gap-5"><nav aria-label="Category sections" className="flex min-w-0 flex-1 gap-6 overflow-x-auto py-4 [scrollbar-width:none]">{links.map((link) => <Link key={link.anchorId} href={`#${link.anchorId}`} aria-current={activeId === link.anchorId ? "location" : undefined} className={`shrink-0 border-b-2 py-1 text-sm font-semibold transition ${activeId === link.anchorId ? "border-[#80C900] text-[#20242A]" : "border-transparent text-neutral-600 hover:text-[#5F9500]"}`}>{link.label}</Link>)}</nav>{quoteLabel ? <Link href="#get-a-quote" className="hidden min-h-10 shrink-0 items-center bg-[#80C900] px-5 text-sm font-semibold text-[#15191d] sm:inline-flex">{quoteLabel}</Link> : null}</div></div>;
}

export function CategoryVideoDialog({ label, videoUrl }: { label: string; videoUrl: string }) {
  const [open, setOpen] = useState(false);
  if (!videoUrl) return null;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-12 items-center border border-white/45 px-6 text-sm font-semibold text-white transition hover:border-[#80C900] hover:text-[#80C900]">
        {label}
      </button>
      {open ? (
        <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-[100] grid place-items-center bg-black/80 p-5">
          <div className="relative aspect-video w-full max-w-5xl overflow-hidden bg-black">
            <button type="button" onClick={() => setOpen(false)} aria-label="Close video" className="absolute right-3 top-3 z-10 grid size-11 place-items-center rounded-full bg-black/70 text-white"><X /></button>
            <iframe src={videoUrl} title={label} allow="autoplay; fullscreen" className="size-full" />
          </div>
        </div>
      ) : null}
    </>
  );
}

type Advantage = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  points: Array<{ id: string; title: string; description: string }>;
};

export function CategoryAdvantageTabs({ items }: { items: Advantage[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  const active = items.find((item) => item.id === activeId) ?? items[0];
  if (!active) return null;
  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-[.72fr_1.28fr]">
      <div role="tablist" aria-label="ZYRON advantages" className="grid content-start border-t border-white/20">
        {items.map((item, index) => (
          <button key={item.id} type="button" role="tab" aria-selected={item.id === active.id} onClick={() => setActiveId(item.id)} className={`flex min-h-16 items-center gap-4 border-b border-white/20 px-4 text-left transition ${item.id === active.id ? "bg-[#80C900] text-[#15191d]" : "text-white hover:bg-white/5"}`}>
            <span className="text-xs tabular-nums opacity-65">{String(index + 1).padStart(2, "0")}</span>
            <span className="font-semibold">{item.title}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" className="min-h-72 border border-white/15 bg-white/[.04] p-7 sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[.16em] text-[#80C900]">{active.subtitle}</p>
        <h3 className="mt-4 text-3xl font-semibold text-white">{active.title}</h3>
        <p className="mt-5 max-w-2xl text-base leading-8 text-white/70">{active.description}</p>
        {active.points.length ? <ul className="mt-7 grid gap-4 sm:grid-cols-2">{active.points.map((point) => <li key={point.id} className="border-l-2 border-[#80C900] pl-4"><strong className="block text-white">{point.title}</strong><span className="mt-1 block text-sm leading-6 text-white/60">{point.description}</span></li>)}</ul> : null}
      </div>
    </div>
  );
}

type FaqItem = { id: string; question: string; answer: string };

export function CategoryFaqList({ items, expandLabel, collapseLabel }: { items: FaqItem[]; expandLabel: string; collapseLabel: string }) {
  const [expanded, setExpanded] = useState<string[]>([]);
  const allExpanded = expanded.length === items.length && items.length > 0;
  function toggle(id: string) {
    setExpanded((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }
  return (
    <div className="mt-10">
      <div className="flex justify-end"><button type="button" onClick={() => setExpanded(allExpanded ? [] : items.map((item) => item.id))} className="border-b border-[#80C900] pb-1 text-sm font-semibold">{allExpanded ? collapseLabel : expandLabel}</button></div>
      <div className="mt-5 border-t border-neutral-300">
        {items.map((item, index) => {
          const open = expanded.includes(item.id);
          return <article key={item.id} className="border-b border-neutral-300"><button type="button" aria-expanded={open} onClick={() => toggle(item.id)} className="flex w-full items-center justify-between gap-6 py-6 text-left"><span className="flex items-start gap-4"><span className="pt-1 text-xs font-semibold text-[#5F9500]">{String(index + 1).padStart(2, "0")}</span><span className="text-lg font-semibold">{item.question}</span></span><ChevronDown className={`shrink-0 transition ${open ? "rotate-180" : ""}`} /></button><div hidden={!open} className="pb-7 pl-10 pr-10 text-base leading-8 text-neutral-600">{item.answer}</div></article>;
        })}
      </div>
    </div>
  );
}
