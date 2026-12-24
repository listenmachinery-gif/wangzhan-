"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type ArticleHeading = { id: string; text: string; level: number };

export function ArticleContents({ headings }: { headings: ArticleHeading[] }) {
  const [current, setCurrent] = useState("");
  useEffect(() => {
    const update = () => {
      let active = "";
      for (const heading of headings) {
        const top = document.getElementById(heading.id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= 150) active = heading.id;
      }
      setCurrent(active);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [headings]);

  const links = <ul className="space-y-2 border-l border-neutral-200">
    {headings.map(({ id, text, level }) => <li key={id}>
      <a href={`#${id}`} aria-current={current === id ? "location" : undefined}
        style={{ paddingLeft: 12 + (level - 2) * 10 }}
        className={`-ml-px block break-words border-l-2 py-1 text-sm ${current === id ? "border-[#80C900] font-semibold text-[#30353c]" : "border-transparent text-[#595E66] hover:text-[#426600]"}`}
        onClick={(event) => {
          if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            const target = document.getElementById(id);
            if (!target) return;
            event.preventDefault();
            history.pushState(null, "", `#${id}`);
            target.focus({ preventScroll: true });
            target.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }}>{text}</a>
    </li>)}
  </ul>;
  return <aside className="min-w-0">
    <nav aria-label="On this page" className="rounded-lg border bg-[#F7F8FA] p-5 lg:sticky lg:top-28 lg:max-h-[calc(100dvh-9rem)] lg:overflow-auto">
      <div className="hidden lg:block"><p className="mb-4 font-bold">On this page</p>{links}<Link href="/news" className="mt-5 inline-block font-semibold text-[#426600]">All News →</Link></div>
      <details className="lg:hidden"><summary className="cursor-pointer font-bold">On this page</summary><div className="mt-4">{links}<Link href="/news" className="mt-4 inline-block font-semibold text-[#426600]">All News →</Link></div></details>
    </nav>
  </aside>;
}
