import Image from "next/image";
import Link from "next/link";

import { NEWS_CATEGORY_LABELS, NEWS_CATEGORY_PATHS } from "@/lib/news/schema";
import { ArticleContents } from "@/components/news/ArticleContents";
import { ArticleProduct, RichArticleBody, richHeadings, type NewsProductCard } from "@/components/news/RichArticleBody";
import type { PublishedNewsArticle } from "@/lib/news/view";

export function NewsArticlePage({
  article, relatedArticles, products = [], previous, next, preview = false,
}: {
  article: PublishedNewsArticle;
  relatedArticles: PublishedNewsArticle[];
  products?: NewsProductCard[];
  previous?: PublishedNewsArticle;
  next?: PublishedNewsArticle;
  preview?: boolean;
}) {
  const display = article.display ?? {};
  const headings = display.toc === false ? [] : article.body
    ? richHeadings(article.body.document, display.tocH4)
    : article.blocks.flatMap((block) => block.type === "heading2" || block.type === "heading3"
      ? [{ id: block.id, text: block.text, level: block.type === "heading2" ? 2 : 3 }] : []);
  const productCards = products.filter((item) => article.relatedProductIds?.includes(item.id));
  const showSidebarInquiry = display.sidebarInquiry !== false;
  const articleColumns = headings.length
    ? `max-w-7xl lg:grid-cols-[250px_minmax(0,820px)] lg:justify-center ${showSidebarInquiry ? "xl:grid-cols-[210px_minmax(0,820px)_200px] xl:gap-8 2xl:max-w-[1440px]" : ""}`
    : `max-w-[884px] ${showSidebarInquiry ? "xl:max-w-[1140px] xl:grid-cols-[minmax(0,820px)_200px] xl:gap-8" : ""}`;
  const dateModified = article.publishedAt.toISOString().slice(0, 10);
  const coverRatio = display.coverRatio ?? "16:9";
  const categoryLabel = article.categoryView?.label ?? NEWS_CATEGORY_LABELS[article.category];
  const categoryPath = article.categoryView?.href ?? NEWS_CATEGORY_PATHS[article.category];
  const Wrapper = preview ? "div" : "main";
  return <Wrapper className="bg-white text-[#30353c]">
    <header className="border-b border-zinc-200 bg-[#F7F8FA] px-5 py-14 sm:px-8 lg:py-20">
      <div className="mx-auto max-w-5xl">
        <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm text-zinc-500"><Link href="/">Home</Link><span>/</span><Link href="/news">News</Link><span>/</span><Link href={categoryPath}>{categoryLabel}</Link></nav>
        <p className="mt-10 text-xs font-bold uppercase tracking-[0.22em] text-[#426600]">{categoryLabel}</p>
        <h1 className="mt-4 max-w-4xl break-words text-[32px] font-bold leading-[1.1] tracking-[-0.03em] sm:text-[40px] lg:text-[54px]">{article.title}</h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-[#595E66]">{article.excerpt}</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#595E66]">
          {article.authorAvatar ? <Image src={article.authorAvatar} alt="" width={40} height={40} className="size-10 rounded-full object-cover" /> : null}
          {article.authorName ? <span><strong>{article.authorHref ? <Link href={article.authorHref} className="hover:underline">{article.authorName}</Link> : article.authorName}</strong>{article.authorRole ? ` · ${article.authorRole}` : ""}</span> : null}
          <time dateTime={article.publishDate}>{article.publishDate}</time>
          {dateModified > article.publishDate ? <span>Updated <time dateTime={dateModified}>{dateModified}</time></span> : null}
          {display.readingTime !== false ? <span>{article.readTimeMinutes} min read</span> : null}
        </div>
      </div>
    </header>
    {article.coverImage && display.cover !== false ? <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-8">
      {coverRatio === "original" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={article.coverImage} alt={article.coverAlt || article.title} fetchPriority="high" className="mx-auto h-auto max-h-[80vh] max-w-full object-contain" />
      ) : <div className={`relative overflow-hidden rounded-lg bg-zinc-100 ${coverRatio === "3:2" ? "aspect-[3/2]" : "aspect-video"}`}>
        <Image src={article.coverImage} alt={article.coverAlt || article.title} fill priority sizes="(max-width: 1280px) 100vw, 1280px" className="object-cover" style={{ objectPosition: `${display.coverFocusX ?? 50}% ${display.coverFocusY ?? 50}%` }} />
      </div>}
    </div> : null}
    <div className={`mx-auto grid gap-8 px-5 py-12 sm:px-8 lg:gap-14 lg:py-16 ${articleColumns}`}>
      {headings.length ? <ArticleContents headings={headings} /> : null}
      <article className="min-w-0">
        {article.keyTakeaways.length && display.takeaways !== false ? <section className="mb-10 rounded-2xl border-l-4 border-[#80C900] bg-[#F7F8FA] p-6"><h2 className="text-xl font-bold">{display.takeawaysTitle || "Key Takeaways"}</h2><ul className="mt-4 space-y-2 pl-5 text-[#595E66] marker:text-[#80C900]">{article.keyTakeaways.map((item) => <li key={item} className="list-disc leading-7">{item}</li>)}</ul></section> : null}
        <div className="space-y-6 break-words text-base leading-[1.8] text-[#454b53] sm:text-[17px]">{article.body ? <RichArticleBody document={article.body.document} products={products} hiddenProducts={display.products === false} /> : article.blocks.map((block) => {
          if (block.type === "heading2") return <h2 key={block.id} id={block.id} tabIndex={-1} className="scroll-mt-28 pt-5 text-3xl font-black tracking-[-0.025em] text-[#30353c]">{block.text}</h2>;
          if (block.type === "heading3") return <h3 key={block.id} id={block.id} tabIndex={-1} className="scroll-mt-28 pt-3 text-2xl font-bold text-[#30353c]">{block.text}</h3>;
          if (block.type === "paragraph") return <p key={block.id}>{block.text}</p>;
          if (block.type === "bullets") return <ul key={block.id} className="space-y-2 pl-6 marker:text-[#80C900]">{block.items.map((item) => <li key={item} className="list-disc">{item}</li>)}</ul>;
          if (block.type === "quote") return <blockquote key={block.id} className="border-l-4 border-[#80C900] pl-6 text-xl font-medium italic text-[#30353c]">{block.text}{block.attribution ? <footer className="mt-3 text-sm not-italic text-zinc-500">— {block.attribution}</footer> : null}</blockquote>;
          if (block.type === "callout") return <aside key={block.id} className="rounded-2xl bg-[#30353c] p-6 text-white"><h3 className="text-xl font-bold text-[#9fdd38]">{block.title}</h3><p className="mt-2 text-zinc-200">{block.text}</p></aside>;
          return <figure key={block.id}>{/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={block.src} alt={block.alt} loading="lazy" className="h-auto max-w-full" />{block.caption ? <figcaption className="mt-2 text-sm text-zinc-500">{block.caption}</figcaption> : null}</figure>;
        })}</div>
        {display.author !== false && article.authorName && (article.authorBio || article.authorLinkedIn) ? <section className="mt-10 border-t pt-6">
          <h2 className="text-lg font-bold">About {article.authorName}</h2>
          <p className="mt-2 whitespace-pre-line text-[#595E66]">{article.authorBio}</p>
          {article.authorLinkedIn ? <a className="mt-2 inline-block text-[#426600] underline" href={article.authorLinkedIn}>LinkedIn</a> : null}
        </section> : null}
        {display.products !== false && productCards.length ? <section className="mt-10 space-y-3"><h2 className="text-xl font-bold">Explore Machines</h2>{productCards.map((product) => <ArticleProduct key={product.id} product={product} />)}</section> : null}
        {relatedArticles[0] && display.related !== false ? <section className="mt-10 border-t pt-6">
          <h2 className="text-lg font-bold">Keep Reading</h2>
          <Link href={relatedArticles[0].href} className="mt-2 inline-block font-semibold text-[#426600] hover:underline">{relatedArticles[0].title} →</Link>
        </section> : null}
        {display.cta !== false ? <section className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-lg border-l-4 border-[#80C900] bg-[#F7F8FA] p-5">
          <h2 className="text-xl font-bold">Discuss Your Application</h2><Link className="rounded bg-[#80C900] px-4 py-2 font-semibold text-[#202900]" href="/contact">Talk to an Engineer →</Link>
        </section> : null}
        {previous || next ? <nav aria-label="Article navigation" className="mt-10 grid gap-3 border-t pt-6 sm:grid-cols-2">
          {previous ? <Link href={previous.href} className="font-semibold text-[#426600]">← Previous Article<span className="mt-1 block text-[#30353c]">{previous.title}</span></Link> : <span />}
          {next ? <Link href={next.href} className="font-semibold text-[#426600] sm:text-right">Next Article →<span className="mt-1 block text-[#30353c]">{next.title}</span></Link> : null}
        </nav> : null}
      </article>
      {showSidebarInquiry ? (
        <aside aria-label="Article inquiry" className={display.cta === false ? "min-w-0" : "hidden min-w-0 xl:block"}>
          <div className="rounded-lg border border-zinc-200 border-t-4 border-t-[#80C900] bg-[#F7F8FA] p-4 xl:sticky xl:top-28">
            <Link href="/contact" className="inline-flex w-full items-center justify-between gap-2 rounded bg-[#80C900] px-3 py-2.5 text-sm font-semibold text-[#202900] hover:bg-[#73b500] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#426600]">
              Request a Quote <span aria-hidden="true">→</span>
            </Link>
          </div>
        </aside>
      ) : null}
    </div>
    {relatedArticles.length && display.related !== false ? <section className="border-t border-zinc-200 bg-[#F7F8FA] px-5 py-14 sm:px-8"><div className="mx-auto max-w-7xl"><h2 className="text-3xl font-black">Related Articles</h2><div className="mt-7 grid gap-5 md:grid-cols-3">{relatedArticles.slice(0, 3).map((item) => <Link key={item.id} href={item.href} className="rounded-2xl border border-zinc-200 bg-white p-6 font-bold hover:border-[#80C900]">{item.title}<span className="mt-3 block text-sm font-normal text-[#426600]">Read article →</span></Link>)}</div></div></section> : null}
  </Wrapper>;
}
