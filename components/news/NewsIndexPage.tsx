import Image from "next/image";
import Link from "next/link";

import { NEWS_CATEGORY_LABELS, NEWS_CATEGORY_PATHS, type NewsCategory } from "@/lib/news/schema";
import type { PublishedNewsArticle } from "@/lib/news/view";

function NewsImage({ article, priority = false }: { article: PublishedNewsArticle; priority?: boolean }) {
  return article.coverImage ? (
    <Image src={article.coverImage} alt={article.coverAlt || article.title} fill priority={priority} sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition duration-500 group-hover:scale-[1.025]" />
  ) : (
    <div className="absolute inset-0 bg-[linear-gradient(135deg,#252a31_0%,#595e66_62%,#80c900_160%)]" aria-hidden />
  );
}

function ArticleCard({ article }: { article: PublishedNewsArticle }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_14px_40px_rgba(20,25,32,0.06)]">
      <Link href={article.href} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#80C900]">
        <div className="relative aspect-[16/10] overflow-hidden"><NewsImage article={article} /></div>
        <div className="p-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6aa900]">{NEWS_CATEGORY_LABELS[article.category]}</p>
          <h2 className="mt-3 text-xl font-bold leading-tight text-[#30353c]">{article.title}</h2>
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#595E66]">{article.excerpt}</p>
          <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs text-zinc-500">
            <time dateTime={article.publishDate}>{article.publishDate}</time><span>{article.readTimeMinutes} min read</span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export function NewsIndexPage({ articles, activeCategory }: { articles: PublishedNewsArticle[]; activeCategory?: NewsCategory }) {
  const featured = articles.find((article) => article.featured) ?? articles[0];
  const remaining = featured ? articles.filter((article) => article.id !== featured.id) : [];
  return (
    <main className="bg-white text-[#30353c]">
      <section className="relative overflow-hidden border-b border-zinc-200 bg-[#F7F8FA] px-5 py-20 sm:px-8 lg:py-28">
        <div className="absolute -right-24 -top-32 size-96 rotate-12 bg-[#80C900]/10" aria-hidden />
        <div className="relative mx-auto max-w-7xl">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#6aa900]">ZYRON Knowledge Center</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-black tracking-[-0.035em] text-[#30353c] sm:text-6xl">{activeCategory ? NEWS_CATEGORY_LABELS[activeCategory] : "News & Insights"}</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[#595E66] sm:text-lg">Follow verified product shipment updates and practical machine expertise from ZYRON Heavy Industry.</p>
        </div>
      </section>
      <nav aria-label="News categories" className="sticky top-0 z-20 border-b border-zinc-200 bg-white/95 px-5 backdrop-blur sm:px-8">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto py-4">
          <Link href="/news" className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold ${!activeCategory ? "bg-[#80C900] text-[#263000]" : "bg-zinc-100 text-[#595E66] hover:bg-zinc-200"}`}>All News</Link>
          {(Object.keys(NEWS_CATEGORY_LABELS) as NewsCategory[]).map((category) => <Link key={category} href={NEWS_CATEGORY_PATHS[category]} className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold ${activeCategory === category ? "bg-[#80C900] text-[#263000]" : "bg-zinc-100 text-[#595E66] hover:bg-zinc-200"}`}>{NEWS_CATEGORY_LABELS[category]}</Link>)}
        </div>
      </nav>
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
        {featured ? <article className="group grid overflow-hidden rounded-3xl border border-zinc-200 bg-[#F7F8FA] lg:grid-cols-[1.15fr_0.85fr]">
          <Link href={featured.href} aria-label="Open featured article" className="relative block min-h-72 overflow-hidden lg:min-h-[440px]"><NewsImage article={featured} priority /></Link>
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6aa900]">Latest · {NEWS_CATEGORY_LABELS[featured.category]}</p>
            <h2 className="mt-4 text-3xl font-black tracking-[-0.025em] sm:text-4xl"><Link href={featured.href}>{featured.title}</Link></h2>
            <p className="mt-5 text-base leading-7 text-[#595E66]">{featured.excerpt}</p>
            <Link href={featured.href} className="mt-7 inline-flex w-fit items-center gap-2 font-bold text-[#557f00]">Read article <span aria-hidden>→</span></Link>
          </div>
        </article> : <div className="rounded-3xl border border-dashed border-zinc-300 bg-[#F7F8FA] px-6 py-20 text-center"><h2 className="text-2xl font-bold">News is being prepared.</h2><p className="mt-3 text-[#595E66]">Published articles will appear here automatically.</p></div>}
        {remaining.length ? <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">{remaining.map((article) => <ArticleCard key={article.id} article={article} />)}</div> : null}
        {activeCategory === "PRODUCT_SHIPMENT" ? <Link href="/shipping-highlights" className="mt-8 inline-flex font-semibold text-[#557f00] hover:underline">Browse Shipping Highlights →</Link> : null}
      </section>
    </main>
  );
}
