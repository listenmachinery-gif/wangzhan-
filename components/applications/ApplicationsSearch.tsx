"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Search } from "lucide-react";

import type { ApplicationContentSection } from "@/lib/applications/content-schema";

import { ApplicationCardGrid } from "./ApplicationsShell";
import styles from "./applications.module.css";

export function ApplicationsSearch({
  items,
  label,
  placeholder,
}: {
  items: ApplicationContentSection["items"];
  label: string;
  placeholder: string;
}) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLocaleLowerCase());
  const filtered = useMemo(() => {
    if (!deferredQuery) return items;
    return items.filter((item) => `${item.title} ${item.description} ${item.label}`.toLocaleLowerCase().includes(deferredQuery));
  }, [deferredQuery, items]);

  return (
    <div>
      <label className={styles.searchBar}>
        <Search aria-hidden="true" size={20} />
        <span className="sr-only">{label}</span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={placeholder} aria-label={label} />
      </label>
      <p className={styles.resultCount} aria-live="polite">{filtered.length} {filtered.length === 1 ? "result" : "results"}</p>
      {filtered.length > 0 ? <ApplicationCardGrid items={filtered} /> : <p className={styles.emptyState}>No matching applications found.</p>}
    </div>
  );
}
