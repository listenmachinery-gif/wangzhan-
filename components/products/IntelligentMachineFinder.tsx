"use client";

import { ArrowRight, Check, Info, Search, SlidersHorizontal, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { forwardRef, useEffect, useMemo, useRef, useState } from "react";

import styles from "@/components/products/IntelligentMachineFinder.module.css";
import { matchMachineModels } from "@/lib/machine-finder/matching";
import { searchMachineFinderItems } from "@/lib/machine-finder/search";
import { normalizeMachineFinderText } from "@/lib/machine-finder/search";
import type { MachineFinderItem } from "@/lib/machine-finder/types";
import type { MachineFinderContent } from "@/lib/machine-finder/config";
import { trackMachineFinderEvent } from "@/lib/machine-finder/events";

function needsUnoptimized(src: string) {
  return src.startsWith("/api/media/");
}

export const IntelligentMachineFinder = forwardRef<HTMLElement, {
  activeCategoryKey: string;
  intent: "CATEGORY" | "SPECIFICATIONS";
  items: MachineFinderItem[];
  content: MachineFinderContent;
  requestedProductId: string;
  onProductRequest: (item: MachineFinderItem) => void;
}>(function IntelligentMachineFinder({ activeCategoryKey, intent, items, content, requestedProductId, onProductRequest }, ref) {
  const [tab, setTab] = useState<"NAME" | "SPECIFICATIONS">(intent === "SPECIFICATIONS" ? "SPECIFICATIONS" : "NAME");
  const [query, setQuery] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement | HTMLSelectElement>(null);
  const trackedMatchRef = useRef("");

  const categoryItems = useMemo(
    () => items.filter((item) => item.categoryKey === activeCategoryKey),
    [activeCategoryKey, items],
  );
  const nameResults = useMemo(
    () => searchMachineFinderItems(items, { query, categoryKey: query.trim() ? "" : activeCategoryKey }),
    [activeCategoryKey, items, query],
  );
  const selectedProduct = categoryItems.find((item) => item.id === selectedProductId) ?? categoryItems[0] ?? null;
  const fields = selectedProduct?.selectionFields ?? [];
  const matchResult = selectedProduct && submitted
    ? matchMachineModels(selectedProduct.models, {
        values,
        units: Object.fromEntries(fields.map((field) => [field.key, field.unit])),
        requiredFieldKeys: fields.filter((field) => field.required).map((field) => field.key),
        context: {},
      })
    : null;

  useEffect(() => {
    setQuery("");
    setSelectedProductId(requestedProductId);
    setValues({});
    setSubmitted(false);
    setTab(intent === "SPECIFICATIONS" ? "SPECIFICATIONS" : "NAME");
  }, [activeCategoryKey, intent, requestedProductId]);

  useEffect(() => {
    if (intent !== "SPECIFICATIONS") return;
    setTab("SPECIFICATIONS");
    requestAnimationFrame(() => firstFieldRef.current?.focus());
  }, [intent]);

  useEffect(() => {
    if (!submitted || !matchResult || matchResult.status === "INCOMPLETE" || !selectedProduct) return;
    const fingerprint = `${selectedProduct.id}:${JSON.stringify(values)}:${matchResult.status}:${matchResult.model?.id ?? ""}`;
    if (trackedMatchRef.current === fingerprint) return;
    trackedMatchRef.current = fingerprint;
    trackMachineFinderEvent({
      type: matchResult.status === "MATCH" ? "MATCH" : "NO_MATCH",
      categoryKey: selectedProduct.categoryKey,
      productId: selectedProduct.id,
      modelId: matchResult.model?.id,
      input: values,
      result: { status: matchResult.status, model: matchResult.model?.name ?? null, candidateCount: matchResult.candidateCount },
    });
  }, [matchResult, selectedProduct, submitted, values]);

  function activateSpecifications() {
    setTab("SPECIFICATIONS");
    requestAnimationFrame(() => firstFieldRef.current?.focus());
  }

  function submitNameSearch() {
    const normalized = normalizeMachineFinderText(query);
    const first = nameResults[0];
    const exact = first && normalized && [first.name, ...first.aliases, ...first.models.flatMap((model) => [model.name, model.sku ?? ""])]
      .some((value) => normalizeMachineFinderText(value) === normalized);
    if (!first || !exact) {
      setTab("NAME");
      trackMachineFinderEvent({ type: "NAME_SEARCH", categoryKey: activeCategoryKey, query, result: { resultCount: nameResults.length } });
      return;
    }
    setSelectedProductId(first.id);
    setTab("SPECIFICATIONS");
    setSubmitted(false);
    onProductRequest(first);
    trackMachineFinderEvent({ type: "NAME_SEARCH", categoryKey: first.categoryKey, productId: first.id, query, result: { resultCount: nameResults.length, exact: true } });
  }

  return (
    <section ref={ref} className={styles.finder} id="intelligent-machine-finder" data-machine-finder>
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}><span aria-hidden="true" />{content.eyebrow}</p>
          <h2>{content.title} <em>{content.accent}</em></h2>
          <p>{content.description}</p>
        </header>

        <form className={styles.searchRow} onSubmit={(event) => { event.preventDefault(); submitNameSearch(); }}>
          <label className={styles.searchBox}>
            <Search aria-hidden="true" size={27} />
            <span className="sr-only">Search machines by name or model</span>
            <input
              value={query}
              placeholder={content.searchPlaceholder}
              onChange={(event) => { setQuery(event.target.value); setTab("NAME"); }}
            />
            {query ? <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={20} /></button> : null}
          </label>
          <button className={styles.searchAction} type="submit">{content.searchButtonLabel}<ArrowRight size={21} /></button>
        </form>

        <div className={styles.tabs} role="tablist" aria-label="Machine finder mode">
          <button type="button" role="tab" aria-selected={tab === "NAME"} onClick={() => setTab("NAME")}>{content.nameTabLabel}</button>
          <button type="button" role="tab" aria-selected={tab === "SPECIFICATIONS"} onClick={activateSpecifications}>{content.specificationsTabLabel}</button>
        </div>

        {tab === "NAME" ? (
          <div className={styles.namePanel} role="tabpanel">
            <div className={styles.resultHeading}>
              <div><span>{query ? "Search Results" : "Explore Category"}</span><h3>{nameResults.length} Machines</h3></div>
              <p>{query ? `Results for “${query}”` : "All published machines in the selected category"}</p>
            </div>
            {nameResults.length ? <div className={styles.productGrid}>
              {nameResults.map((item) => <ProductResultCard key={item.id} item={item} onConfigure={() => { setSelectedProductId(item.id); setSubmitted(false); setTab("SPECIFICATIONS"); onProductRequest(item); }} />)}
            </div> : <div className={styles.empty}><Search size={30} /><h3>No matching machines</h3><p>Try a product name, model or series alias.</p></div>}
          </div>
        ) : (
          <div className={styles.specPanel} role="tabpanel">
            <form className={styles.configuration} onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}>
              <div className={styles.configurationTitle}><SlidersHorizontal size={20} /><div><h3>Configure Your Machine</h3><p>All required conditions are matched together.</p></div></div>
              <label>
                <span>{content.machineTypeLabel}</span>
                <select
                  ref={fields.length ? undefined : firstFieldRef as React.RefObject<HTMLSelectElement>}
                  value={selectedProduct?.id ?? ""}
                  onChange={(event) => { setSelectedProductId(event.target.value); setValues({}); setSubmitted(false); }}
                >
                  {categoryItems.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
              {fields.map((field, index) => <label key={field.id}>
                <span>{field.label}{field.required ? " *" : ""}</span>
                {field.type === "SELECT" ? <select
                  ref={index === 0 ? firstFieldRef as React.RefObject<HTMLSelectElement> : undefined}
                  value={values[field.key] ?? ""}
                  required={field.required}
                  onChange={(event) => { setValues((current) => ({ ...current, [field.key]: event.target.value })); setSubmitted(false); }}
                ><option value="">{field.placeholder || "Select"}</option>{field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : <span className={styles.inputWithUnit}><input
                  ref={index === 0 ? firstFieldRef as React.RefObject<HTMLInputElement> : undefined}
                  type={field.type === "NUMBER" ? "number" : "text"}
                  value={values[field.key] ?? ""}
                  required={field.required}
                  placeholder={field.placeholder}
                  onChange={(event) => { setValues((current) => ({ ...current, [field.key]: event.target.value })); setSubmitted(false); }}
                />{field.unit ? <b>{field.unit}</b> : null}</span>}
              </label>)}
              {!fields.length ? <div className={styles.reviewNote}><Info size={18} /><span>This product’s verified selection fields are being prepared. Submit it for engineering review.</span></div> : null}
              <button className={styles.matchAction} type="submit"><Search size={20} />{content.matchButtonLabel}</button>
              {matchResult?.status === "MATCH" ? <p className={styles.recommendedLine}><Check size={18} />Recommended model: <strong>{matchResult.model?.name}</strong></p> : null}
            </form>

            <div className={styles.matches} aria-live="polite">
              <div className={styles.matchesHeader}><div><span>Verified Result</span><h3>Matching Models {matchResult?.status === "MATCH" ? "(1)" : ""}</h3></div></div>
              {!submitted && selectedProduct ? <div className={styles.selectedPreview}><p>Selected product</p><ProductResultCard item={selectedProduct} onConfigure={() => firstFieldRef.current?.focus()} /></div> : null}
              {matchResult?.status === "INCOMPLETE" ? <div className={styles.empty}><Info size={30} /><h3>Complete required fields</h3><p>Please provide every required value before matching.</p></div> : null}
              {matchResult?.status === "REVIEW_REQUIRED" ? <EngineeringReview product={selectedProduct} values={values} content={content} /> : null}
              {matchResult?.status === "MATCH" && matchResult.model && selectedProduct ? <ModelResult item={selectedProduct} modelName={matchResult.model.name} sku={matchResult.model.sku} values={values} /> : null}
            </div>
          </div>
        )}
      </div>
    </section>
  );
});

function ProductResultCard({ item, onConfigure }: { item: MachineFinderItem; onConfigure: () => void }) {
  return <article className={styles.productCard}>
    <span className={styles.productImage}><Image src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1000px) 25vw, 50vw" unoptimized={needsUnoptimized(item.image)} /></span>
    <span className={styles.productBody}><span><Link href={`/products/${item.slug}`}><b>{item.name}</b></Link><small>{item.summary}</small>{item.models.length ? <em>{item.models.map((model) => model.name).slice(0, 3).join(" · ")}</em> : null}</span><button type="button" aria-label={`Configure ${item.name}`} onClick={onConfigure}><SlidersHorizontal size={19} /></button></span>
  </article>;
}

function EngineeringReview({ product, values, content }: { product: MachineFinderItem | null; values: Record<string, string>; content: MachineFinderContent }) {
  const params = new URLSearchParams({ finder: "engineering-review", product: product?.name ?? "", requirements: JSON.stringify(values) });
  return <div className={styles.reviewResult}><Info size={28} /><h3>{content.reviewTitle}</h3><p>{content.reviewDescription}</p><Link href={`/contact?${params.toString()}`} onClick={() => trackMachineFinderEvent({ type: "ENGINEERING_REVIEW", categoryKey: product?.categoryKey, productId: product?.id, input: values })}>{content.reviewButtonLabel}<ArrowRight size={18} /></Link></div>;
}

function ModelResult({ item, modelName, sku, values }: { item: MachineFinderItem; modelName: string; sku: string | null; values: Record<string, string> }) {
  const params = new URLSearchParams({ finder: "verified-match", product: item.name, model: modelName, requirements: JSON.stringify(values) });
  return <article className={styles.modelCard}>
    <span className={styles.modelImage}><Image src={item.image} alt={item.imageAlt} fill sizes="40vw" unoptimized={needsUnoptimized(item.image)} /></span>
    <div><p>Verified recommendation</p><h3>{modelName}</h3>{sku ? <strong>{sku}</strong> : null}<div className={styles.modelActions}><Link href={`/products/${item.slug}`}>View Details<ArrowRight size={18} /></Link><Link href={`/contact?${params.toString()}`} onClick={() => trackMachineFinderEvent({ type: "QUOTE_CLICK", categoryKey: item.categoryKey, productId: item.id, result: { model: modelName } })}>Request Quote</Link></div></div>
  </article>;
}
