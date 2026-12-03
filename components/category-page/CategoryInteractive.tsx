"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, ChevronDown, Globe2, X } from "lucide-react";

export const CATEGORY_QUOTE_EVENT = "zyron:category-product-quote";

export type CategoryQuoteDetail = {
  categorySlug: string;
  productId: string;
  productSlug: string;
  productName: string;
};

export function CategoryProductQuoteButton({ detail, label }: { detail: CategoryQuoteDetail; label: string }) {
  function requestQuote() {
    window.dispatchEvent(new CustomEvent<CategoryQuoteDetail>(CATEGORY_QUOTE_EVENT, { detail }));
    const inquiry = document.getElementById("get-a-quote");
    if (inquiry) {
      history.replaceState(null, "", "#get-a-quote");
      if (typeof inquiry.scrollIntoView === "function") {
        inquiry.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  return <button type="button" onClick={requestQuote} aria-label={`${label} for ${detail.productName}`} className="relative z-10 inline-flex min-h-11 items-center justify-center bg-[#80C900] px-4 text-sm font-semibold text-[#15191d] transition hover:bg-[#91df12]">{label}</button>;
}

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
  return <div data-category-sticky-navigation className="categoryPageSection sticky z-40 border-b border-neutral-200 bg-white/95 backdrop-blur" style={{ top: stickyOffset }}><div className="categoryPageShell flex min-h-16 items-center gap-5"><nav aria-label="Category sections" className="flex min-w-0 flex-1 gap-6 overflow-x-auto py-4 [scrollbar-width:none]">{links.map((link) => <Link key={link.anchorId} href={`#${link.anchorId}`} aria-current={activeId === link.anchorId ? "location" : undefined} className={`shrink-0 border-b-2 py-1 text-sm font-semibold transition ${activeId === link.anchorId ? "border-[#80C900] text-[#20242A]" : "border-transparent text-neutral-600 hover:text-[#5F9500]"}`}>{link.label}</Link>)}</nav>{quoteLabel ? <Link href="#get-a-quote" className="hidden min-h-10 shrink-0 items-center bg-[#80C900] px-5 text-sm font-semibold text-[#15191d] sm:inline-flex">{quoteLabel}</Link> : null}</div></div>;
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

type StoryTab = "SHIPMENTS" | "STORIES" | "REVIEWS";
type StoryItem = {
  id: string;
  kind: StoryTab;
  title: string;
  description: string;
  country: string;
  equipment: string;
  date: string;
  image: string;
  imageAlt: string;
  href: string;
};

const storyTabLabels: Record<StoryTab, string> = {
  SHIPMENTS: "Latest Shipments",
  STORIES: "Customer Stories",
  REVIEWS: "Reviews",
};

export function CategoryStoryBrowser({ items, tabs, pageSize, showFilters }: { items: StoryItem[]; tabs: StoryTab[]; pageSize: number; showFilters: boolean }) {
  const [activeTab, setActiveTab] = useState<StoryTab>(tabs[0] ?? "SHIPMENTS");
  const [country, setCountry] = useState("");
  const [equipment, setEquipment] = useState("");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const countries = [...new Set(items.map((item) => item.country).filter(Boolean))].sort();
  const equipmentOptions = [...new Set(items.map((item) => item.equipment).filter(Boolean))].sort();
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = items.filter((item) => item.kind === activeTab)
    .filter((item) => !country || item.country === country)
    .filter((item) => !equipment || item.equipment === equipment)
    .filter((item) => !normalizedQuery || `${item.country} ${item.title} ${item.equipment}`.toLowerCase().includes(normalizedQuery));
  const visible = filtered.slice(0, visibleCount);
  const changeTab = (tab: StoryTab) => {
    setActiveTab(tab);
    setVisibleCount(pageSize);
  };

  return <div className="mt-10">
    <div role="tablist" aria-label="Global success story types" className="flex gap-6 overflow-x-auto border-b border-neutral-300">
      {tabs.map((tab) => <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} onClick={() => changeTab(tab)} className={`shrink-0 border-b-2 px-1 pb-4 text-sm font-semibold transition ${activeTab === tab ? "border-[#80C900] text-[#20242A]" : "border-transparent text-neutral-500 hover:text-[#5F9500]"}`}>{storyTabLabels[tab]}</button>)}
    </div>
    {showFilters ? <div className="mt-6 grid gap-3 bg-[#F5F6F7] p-4 sm:grid-cols-3">
      <label className="grid gap-2 text-xs font-semibold uppercase tracking-[.1em] text-neutral-600">Country<input aria-label="Search country" value={query} onChange={(event) => { setQuery(event.target.value); setVisibleCount(pageSize); }} placeholder="Search country" className="h-11 border border-neutral-300 bg-white px-3 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#80C900]" /></label>
      <label className="grid gap-2 text-xs font-semibold uppercase tracking-[.1em] text-neutral-600">Country filter<select aria-label="Filter by country" value={country} onChange={(event) => { setCountry(event.target.value); setVisibleCount(pageSize); }} className="h-11 border border-neutral-300 bg-white px-3 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#80C900]"><option value="">All countries</option>{countries.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
      <label className="grid gap-2 text-xs font-semibold uppercase tracking-[.1em] text-neutral-600">Equipment<select aria-label="Filter by equipment" value={equipment} onChange={(event) => { setEquipment(event.target.value); setVisibleCount(pageSize); }} className="h-11 border border-neutral-300 bg-white px-3 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#80C900]"><option value="">All equipment</option>{equipmentOptions.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
    </div> : null}
    {visible.length ? <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{visible.map((item) => <Link key={item.id} href={item.href || "#"} data-testid="shipping-story-card" className="categoryPageCard categoryPageCardLink overflow-hidden"><div className={`categoryPageMedia aspect-[16/10] ${item.image ? "" : "after:absolute after:inset-0 after:grid after:place-items-center after:text-sm after:text-neutral-500 after:content-['Image_not_configured']"}`}>{item.image ? <Image src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1280px) 32vw, (min-width: 768px) 50vw, 100vw" className="!object-cover" /> : null}</div><div className="p-6"><div className="flex flex-wrap gap-4 text-xs uppercase tracking-[.12em] text-neutral-500">{item.country ? <span className="flex items-center gap-2"><Globe2 size={14} />{item.country}</span> : null}{item.date ? <span className="flex items-center gap-2"><CalendarDays size={14} />{item.date}</span> : null}</div><h3 className="mt-4 text-xl font-semibold">{item.title}</h3><p className="mt-3 text-sm leading-7 text-neutral-600">{item.description}</p>{item.equipment ? <p className="mt-4 text-sm font-semibold text-[#5F9500]">{item.equipment}</p> : null}<span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold">View Record<ArrowRight size={15} /></span></div></Link>)}</div> : <div className="mt-8 border border-dashed border-neutral-300 bg-white px-6 py-16 text-center"><p className="font-semibold">{activeTab === "SHIPMENTS" ? "No published delivery records are available for this category yet." : `No published ${storyTabLabels[activeTab].toLowerCase()} are available for this category yet.`}</p><p className="mt-2 text-sm text-neutral-600">New records will appear here after they pass the existing review and publication workflow.</p></div>}
    {visibleCount < filtered.length ? <div className="mt-8 text-center"><button type="button" onClick={() => setVisibleCount((count) => count + pageSize)} className="inline-flex min-h-11 items-center border border-[#20242A] px-6 text-sm font-semibold transition hover:border-[#80C900] hover:text-[#5F9500]">Show More</button></div> : null}
  </div>;
}
