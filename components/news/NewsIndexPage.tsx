import Image from "next/image";
import Link from "next/link";

import { NEWS_CATEGORY_LABELS, NEWS_CATEGORY_PATHS, type NewsCategory } from "@/lib/news/schema";
import type { PublishedNewsArticle } from "@/lib/news/view";

export type NewsTab = { label: string; href: string; count?: number };
const defaultTabs = Object.entries(NEWS_CATEGORY_LABELS).map(([key, label]) => ({ label, href: NEWS_CATEGORY_PATHS[key as NewsCategory] }));

function NewsImage({ article, priority = false, featured = false }: { article: PublishedNewsArticle; priority?: boolean; featured?: boolean }) {
  return article.coverImage ? (
    <Image src={article.coverImage} alt={article.coverAlt || article.title} fill priority={priority}
      sizes={featured ? "(max-width: 1023px) 100vw, 58vw" : "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"}
      style={{ objectPosition: `${article.display?.coverFocusX ?? 50}% ${article.display?.coverFocusY ?? 50}%` }}
      className="object-cover motion-safe:transition-transform motion-safe:group-hover:scale-[1.025]" />
  ) : <div className="absolute inset-0 grid place-items-center bg-[#f1f3ef] text-xl font-bold tracking-[0.16em] text-[#595E66]" aria-hidden>ZYRON</div>;
}

function ArticleFacts({ article }: { article: PublishedNewsArticle }) {
  return <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-[#595E66]">
    <time dateTime={article.publishDate}>{article.publishDate}</time>
    {article.display?.readingTime !== false ? <span>{article.readTimeMinutes} min read</span> : null}
  </div>;
}

function ArticleCard({ article }: { article: PublishedNewsArticle }) {
  return <article className="group overflow-hidden rounded-lg border border-zinc-200 bg-white">
    <Link href={article.href} className="block focus-visible:ring-2 focus-visible:ring-[#80C900]">
      <div className="relative aspect-video overflow-hidden"><NewsImage article={article} /></div>
      <div className="space-y-3 p-5">
        <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#426600]">{article.categoryView?.label ?? NEWS_CATEGORY_LABELS[article.category]}</p>
        <ArticleFacts article={article} />
        <h2 className="line-clamp-3 break-words text-xl font-bold leading-tight group-hover:text-[#426600]">{article.title}</h2>
        <p className="line-clamp-3 break-words text-sm leading-6 text-[#595E66]">{article.excerpt}</p>
        <span className="inline-block pt-1 text-sm font-semibold text-[#426600]">Read More →</span>
      </div>
    </Link>
  </article>;
}

export function newsPageHref(path: string, page: number) { return page <= 1 ? path : `${path}?page=${page}`; }

export function NewsIndexPage({
  articles, activeCategory, activePath, title, description, tabs = defaultTabs, page = 1, pageSize = 9,
}: {
  articles: PublishedNewsArticle[]; activeCategory?: NewsCategory; activePath?: string;
  title?: string; description?: string; tabs?: NewsTab[]; page?: number; pageSize?: number;
}) {
  const path = activePath ?? (activeCategory ? NEWS_CATEGORY_PATHS[activeCategory] : "/news");
  const heading = title ?? (activeCategory ? NEWS_CATEGORY_LABELS[activeCategory] : "News & Insights");
  const featured = articles.filter((article) => article.featured)
    .toSorted((a, b) => (a.featuredOrder ?? 9999) - (b.featuredOrder ?? 9999))[0] ?? articles[0];
  const normal = featured ? articles.filter((article) => article.id !== featured.id) : [];
  const pageCount = Math.max(1, Math.ceil(normal.length / pageSize));
  const current = Math.min(Math.max(page, 1), pageCount);
  const visible = normal.slice((current - 1) * pageSize, current * pageSize);
  const pagination = [...new Set([1, current - 1, current, current + 1, pageCount])]
    .filter((number) => number >= 1 && number <= pageCount).sort((a, b) => a - b);
  return <main className="bg-white text-[#30353c]">
    <header className="border-b border-zinc-200 bg-[#F7F8FA] px-5 py-10 sm:px-8 lg:py-14">
      <div className="mx-auto max-w-7xl">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap gap-2 text-sm text-[#595E66]">
          <Link href="/">Home</Link><span aria-hidden>/</span>
          {path === "/news" ? <span aria-current="page">News &amp; Insights</span> : <><Link href="/news">News &amp; Insights</Link><span aria-hidden>/</span><span aria-current="page">{heading}</span></>}
        </nav>
        <p className="border-l-4 border-[#80C900] pl-3 text-sm font-bold uppercase tracking-[0.18em] text-[#595E66]">ZYRON</p>
        <h1 className="mt-3 break-words text-4xl font-bold tracking-tight sm:text-5xl">{heading}</h1>
        <p className="mt-4 max-w-2xl leading-7 text-[#595E66]">{description || "Explore technical knowledge, machine selection guides, industry applications, customer stories, and the latest updates from ZYRON Heavy Industry."}</p>
      </div>
    </header>
    <nav aria-label="News categories" className="border-b border-zinc-200 px-5 sm:px-8">
      <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto py-4">
        {[{ label: "All News", href: "/news", count: undefined }, ...tabs].map((tab) =>
          <Link key={tab.href} href={tab.href} aria-current={tab.href === path ? "page" : undefined}
            className={`whitespace-nowrap rounded px-4 py-2 text-sm font-semibold ${tab.href === path ? "bg-[#80C900] text-[#263000]" : "bg-zinc-100 text-[#41474e] hover:bg-zinc-200"}`}>
            {tab.label}{tab.count !== undefined ? ` (${tab.count})` : ""}
          </Link>,
        )}
      </div>
    </nav>
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
      {featured && current === 1 ? <article className="group grid overflow-hidden rounded-lg border border-zinc-200 bg-[#F7F8FA] lg:grid-cols-[58%_42%]">
        <Link href={featured.href} aria-label="Open featured article" className="relative block aspect-video overflow-hidden lg:aspect-auto lg:min-h-80"><NewsImage article={featured} priority featured /></Link>
        <div className="flex min-w-0 flex-col justify-center gap-4 p-6 sm:p-9">
          <p className="text-xs font-bold uppercase tracking-wide text-[#426600]">{featured.featured ? "Featured" : "Latest"} · {featured.categoryView?.label ?? NEWS_CATEGORY_LABELS[featured.category]}</p>
          <ArticleFacts article={featured} />
          <h2 className="break-words text-3xl font-bold tracking-tight sm:text-4xl"><Link href={featured.href}>{featured.title}</Link></h2>
          <p className="break-words leading-7 text-[#595E66]">{featured.excerpt}</p>
          {featured.authorName ? <div className="flex items-center gap-3 text-sm text-[#595E66]">
            {featured.authorAvatar ? <Image src={featured.authorAvatar} alt="" width={38} height={38} className="size-9 rounded-full object-cover" /> : null}
            <div><p className="font-semibold">{featured.authorName}</p>{featured.authorRole ? <p>{featured.authorRole}</p> : null}</div>
          </div> : null}
          <Link href={featured.href} className="inline-flex w-fit font-bold text-[#426600]">Read Article →</Link>
        </div>
      </article> : null}
      {!featured ? <div className="rounded-lg border bg-[#F7F8FA] px-6 py-14 text-center"><h2 className="text-xl font-bold">No articles yet</h2><p className="mt-2 text-[#595E66]">New articles will appear here after publication.</p></div> : null}
      {visible.length ? <div className={`grid gap-6 md:grid-cols-2 lg:grid-cols-3 ${current === 1 ? "mt-8" : ""}`}>{visible.map((article) => <ArticleCard key={article.id} article={article} />)}</div> : null}
      {pageCount > 1 ? <nav aria-label="News pagination" className="mt-9 flex flex-wrap items-center justify-center gap-2 text-sm font-semibold">
        {current > 1 ? <Link className="rounded border px-3 py-2" href={newsPageHref(path, current - 1)}>Previous</Link> : null}
        {pagination.map((number, index) => <span className="inline-flex items-center gap-2" key={number}>
          {index && number - pagination[index - 1] > 1 ? <span aria-hidden>…</span> : null}
          <Link href={newsPageHref(path, number)} aria-current={number === current ? "page" : undefined} aria-label={`Page ${number}`} className={`rounded border px-3 py-2 ${number === current ? "bg-[#80C900]" : ""}`}>{number}</Link>
        </span>)}
        {current < pageCount ? <Link className="rounded border px-3 py-2" href={newsPageHref(path, current + 1)}>Next</Link> : null}
      </nav> : null}
      {activeCategory === "PRODUCT_SHIPMENT" ? <Link href="/shipping-highlights" className="mt-8 inline-flex font-semibold text-[#426600] hover:underline">Browse Shipping Highlights →</Link> : null}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
        <h2 className="text-lg font-semibold">Need Help Choosing a Machine?</h2>
        <Link href="/contact" className="rounded bg-[#80C900] px-4 py-2 font-semibold text-[#263000]">Contact Our Team →</Link>
      </div>
    </section>
  </main>;
}
