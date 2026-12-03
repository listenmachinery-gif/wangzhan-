"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, Search } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";

import type { CategoryFaqContent } from "@/lib/category-page/types";

export type CategoryFaqPublicContent = Omit<CategoryFaqContent, "categories"> & {
  categories: Array<Omit<CategoryFaqContent["categories"][number], "items"> & {
    items: Array<Omit<CategoryFaqContent["categories"][number]["items"][number], "internalNote">>;
  }>;
};

type FaqCategory = CategoryFaqPublicContent["categories"][number];

function sortedEnabledCategories(categories: FaqCategory[]) {
  return categories
    .filter((category) => category.enabled)
    .sort((a, b) => a.order - b.order)
    .map((category) => ({
      ...category,
      items: category.items.filter((item) => item.enabled).sort((a, b) => a.order - b.order),
    }))
    .filter((category) => category.items.length > 0);
}

export function CategoryFaqExplorer({ content }: { content: CategoryFaqPublicContent }) {
  const categories = useMemo(() => sortedEnabledCategories(content.categories), [content.categories]);
  const allItemIds = useMemo(() => categories.flatMap((category) => category.items.map((item) => item.id)), [categories]);
  const initialOpen = allItemIds.includes(content.defaultOpenItem) ? content.defaultOpenItem : allItemIds[0];
  const [openIds, setOpenIds] = useState<string[]>(initialOpen ? [initialOpen] : []);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const [activeCategory, setActiveCategory] = useState(categories[0]?.id ?? "");

  const filteredCategories = useMemo(() => {
    if (!deferredQuery) return categories;
    return categories.map((category) => ({
      ...category,
      items: category.items.filter((item) => [
        category.title,
        item.question,
        item.answer,
        ...item.keywords,
      ].join(" ").toLowerCase().includes(deferredQuery)),
    })).filter((category) => category.items.length > 0);
  }, [categories, deferredQuery]);

  const visibleCategories = deferredQuery
    ? filteredCategories
    : filteredCategories.filter((category) => category.id === activeCategory);
  const visibleItemIds = visibleCategories.flatMap((category) => category.items.map((item) => item.id));
  const allVisibleOpen = visibleItemIds.length > 0 && visibleItemIds.every((id) => openIds.includes(id));

  useEffect(() => {
    if (deferredQuery || typeof IntersectionObserver === "undefined") return;
    const elements = categories
      .map((category) => document.getElementById(`faq-category-${category.id}`))
      .filter((element): element is HTMLElement => Boolean(element));
    if (!elements.length) return;
    const observer = new IntersectionObserver((entries) => {
      const current = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (current?.target instanceof HTMLElement) setActiveCategory(current.target.dataset.faqCategory ?? "");
    }, { rootMargin: "-24% 0px -62% 0px", threshold: [0, .1, .35] });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [categories, deferredQuery]);

  function toggle(id: string) {
    setOpenIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function toggleAll() {
    setOpenIds((current) => allVisibleOpen
      ? current.filter((id) => !visibleItemIds.includes(id))
      : [...new Set([...current, ...visibleItemIds])]);
  }

  function navigateToCategory(id: string) {
    setActiveCategory(id);
    const category = categories.find((item) => item.id === id);
    setOpenIds(category?.items[0] ? [category.items[0].id] : []);
    window.requestAnimationFrame(() => {
      const target = document.getElementById(`faq-category-${id}`);
      if (!target) return;
      const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (typeof target.scrollIntoView === "function") {
        target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      }
    });
  }

  const matchCount = visibleItemIds.length;
  const matchLabel = matchCount === 1 ? content.resultSingularLabel : content.resultPluralLabel;

  return (
    <>
      <div className="mt-12 grid min-w-0 gap-10 border-t border-[#DADDE0] pt-8 lg:grid-cols-[minmax(230px,25%)_minmax(0,75%)] lg:gap-16">
        <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start" aria-label="FAQ topics">
          <h3 className="text-sm font-semibold uppercase tracking-[.08em] text-[#22262B]">Explore by Topic</h3>
          <nav className="mt-5 flex min-w-0 gap-2 overflow-x-auto pb-2 [scrollbar-width:none] lg:block lg:overflow-visible lg:pb-0" aria-label="FAQ categories">
            {categories.map((category) => {
              const active = category.id === activeCategory;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => navigateToCategory(category.id)}
                  aria-current={active ? "location" : undefined}
                  className={`flex min-h-14 shrink-0 items-center gap-3 border-l-[3px] px-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80C900] lg:w-full lg:border-b lg:border-b-[#DADDE0] ${active ? "border-l-[#80C900] bg-[#ECF6DD] text-[#22262B]" : "border-l-transparent bg-transparent text-[#59616A] hover:bg-white"}`}
                >
                  <span className="text-lg font-semibold tabular-nums text-[#66A300]">{String(category.order).padStart(2, "0")}</span>
                  <span className="whitespace-nowrap text-sm font-semibold">{category.title}</span>
                  <span className="ml-auto text-xs text-[#707780]">({String(category.items.length).padStart(2, "0")})</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-col gap-4 border-b border-[#DADDE0] pb-5 sm:flex-row sm:items-center">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">{content.searchPlaceholder}</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#707780]" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={content.searchPlaceholder}
                className="h-12 w-full border border-[#BFC4C9] bg-white pl-12 pr-4 text-base text-[#22262B] outline-none transition-colors placeholder:text-[#707780] focus:border-[#80C900] focus-visible:ring-2 focus-visible:ring-[#80C900]/25"
              />
            </label>
            <div className="flex min-h-11 items-center justify-between gap-5 sm:justify-end">
              <span aria-live="polite" className="text-sm text-[#707780]">{matchCount} {matchLabel}</span>
              {matchCount ? (
                <button type="button" onClick={toggleAll} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#3D444B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80C900]">
                  {allVisibleOpen ? content.collapseLabel : content.expandLabel}
                  {allVisibleOpen ? <Minus aria-hidden="true" size={18} /> : <Plus aria-hidden="true" size={18} />}
                </button>
              ) : null}
            </div>
          </div>

          {filteredCategories.length ? (
            <div>
              {filteredCategories.map((category) => (
                <section
                  key={category.id}
                  id={`faq-category-${category.id}`}
                  data-faq-category={category.id}
                  className="scroll-mt-32 pt-9"
                  hidden={!deferredQuery && category.id !== activeCategory}
                  aria-labelledby={`faq-category-title-${category.id}`}
                >
                  <h3 id={`faq-category-title-${category.id}`} className="flex items-baseline gap-3 border-b border-[#BFC4C9] pb-4 text-2xl font-semibold text-[#22262B] sm:text-[30px]">
                    <span className="text-[#66A300]">{String(category.order).padStart(2, "0")}</span>
                    <span aria-hidden="true" className="font-normal text-[#A5ABB1]">/</span>
                    {category.title}
                  </h3>
                  <div>
                    {category.items.map((item) => {
                      const open = openIds.includes(item.id);
                      const panelId = `faq-panel-${item.id}`;
                      return (
                        <article key={item.id} id={`faq-${item.id}`} className="border-b border-[#DADDE0]">
                          <h4>
                            <button
                              type="button"
                              id={`faq-trigger-${item.id}`}
                              aria-label={item.question}
                              aria-expanded={open}
                              aria-controls={panelId}
                              onClick={() => toggle(item.id)}
                              className="flex min-h-16 w-full items-start gap-4 py-5 text-left text-[#22262B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#80C900]"
                            >
                              <span className="min-w-8 text-sm font-semibold tabular-nums text-[#66A300]">{String(item.order).padStart(2, "0")}.</span>
                              <span className="flex-1 text-base font-semibold leading-6 sm:text-lg">{item.question}</span>
                              {open ? <Minus aria-hidden="true" className="mt-1 shrink-0 text-[#66A300]" size={20} /> : <Plus aria-hidden="true" className="mt-1 shrink-0 text-[#707780]" size={20} />}
                            </button>
                          </h4>
                          <div id={panelId} role="region" aria-labelledby={`faq-trigger-${item.id}`} hidden={!open} data-faq-answer className="pb-6 pl-12 pr-8 text-base font-normal leading-7 text-[#59616A]">
                            <p className="whitespace-pre-line">{item.answer}</p>
                            {item.relatedHref && item.relatedLabel ? <Link href={item.relatedHref} className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-[#4F7F00] underline-offset-4 hover:underline">{item.relatedLabel}<ArrowRight aria-hidden="true" size={16} /></Link> : null}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          ) : <p className="border-b border-[#DADDE0] py-16 text-center text-base font-semibold text-[#59616A]">{content.noResultsLabel}</p>}
        </div>
      </div>

      <div className="mt-16 grid gap-6 bg-[#3D444B] px-6 py-8 text-white sm:px-9 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="border-l-[3px] border-[#80C900] pl-5">
          <h3 className="text-2xl font-semibold sm:text-3xl">{content.cta.heading}</h3>
          <p className="mt-2 max-w-3xl text-base font-normal leading-7 text-white/75">{content.cta.description}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href={content.cta.primaryHref} className="inline-flex min-h-12 items-center justify-center gap-3 bg-[#80C900] px-6 text-sm font-semibold text-[#182000] transition-colors hover:bg-[#91DD12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{content.cta.primaryLabel}<ArrowRight aria-hidden="true" size={17} /></Link>
          <Link href={content.cta.secondaryHref} className="inline-flex min-h-12 items-center justify-center gap-3 border border-white/70 px-6 text-sm font-semibold text-white transition-colors hover:border-[#80C900] hover:text-[#80C900] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{content.cta.secondaryLabel}<ArrowRight aria-hidden="true" size={17} /></Link>
        </div>
      </div>
    </>
  );
}
