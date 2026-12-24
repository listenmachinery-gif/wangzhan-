import Image from "next/image";
import Link from "next/link";

import { NEWS_CATEGORY_LABELS, NEWS_CATEGORY_PATHS } from "@/lib/news/schema";
import type { PublishedNewsArticle } from "@/lib/news/view";

export function NewsArticlePage({ article, relatedArticles, preview = false }: { article: PublishedNewsArticle; relatedArticles: PublishedNewsArticle[]; preview?: boolean }) {
  const headings = article.blocks.filter((block) => block.type === "heading2" || block.type === "heading3");
  const Wrapper = preview ? "div" : "main";
  return <Wrapper className="bg-white text-[#30353c]">
    <header className="border-b border-zinc-200 bg-[#F7F8FA] px-5 py-14 sm:px-8 lg:py-20">
      <div className="mx-auto max-w-5xl">
        <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm text-zinc-500"><Link href="/">Home</Link><span>/</span><Link href="/news">News</Link><span>/</span><Link href={NEWS_CATEGORY_PATHS[article.category]}>{NEWS_CATEGORY_LABELS[article.category]}</Link></nav>
        <p className="mt-10 text-xs font-bold uppercase tracking-[0.22em] text-[#6aa900]">{NEWS_CATEGORY_LABELS[article.category]}</p>
        <h1 className="mt-4 max-w-4xl text-4xl font-black leading-[1.06] tracking-[-0.035em] sm:text-6xl">{article.title}</h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-[#595E66]">{article.excerpt}</p>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-500"><span>{article.authorName}{article.authorRole ? ` · ${article.authorRole}` : ""}</span><time dateTime={article.publishDate}>{article.publishDate}</time><span>{article.readTimeMinutes} min read</span></div>
      </div>
    </header>
    {article.coverImage ? <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-8"><div className="relative aspect-[16/8] overflow-hidden rounded-3xl bg-zinc-100"><Image src={article.coverImage} alt={article.coverAlt || article.title} fill priority sizes="(max-width: 1280px) 100vw, 1280px" className="object-cover" /></div></div> : null}
    <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[240px_minmax(0,760px)] lg:justify-center lg:py-20">
      <aside>{headings.length ? <nav aria-label="On this page" className="rounded-2xl border border-zinc-200 bg-[#F7F8FA] p-5 lg:sticky lg:top-28"><p className="font-bold">On this page</p><ul className="mt-4 space-y-3 text-sm text-[#595E66]">{headings.map((heading) => <li key={heading.id} className={heading.type === "heading3" ? "pl-3" : ""}><a href={`#${heading.id}`} className="hover:text-[#6aa900]">{heading.text}</a></li>)}</ul></nav> : null}</aside>
      <article className="min-w-0">
        {article.keyTakeaways.length ? <section className="mb-10 rounded-2xl border-l-4 border-[#80C900] bg-[#F7F8FA] p-6"><h2 className="text-xl font-bold">Key takeaways</h2><ul className="mt-4 space-y-2 pl-5 text-[#595E66] marker:text-[#80C900]">{article.keyTakeaways.map((item) => <li key={item} className="list-disc leading-7">{item}</li>)}</ul></section> : null}
        <div className="space-y-7 text-base leading-8 text-[#454b53]">{article.blocks.map((block) => {
          if (block.type === "heading2") return <h2 key={block.id} id={block.id} className="scroll-mt-28 pt-5 text-3xl font-black tracking-[-0.025em] text-[#30353c]">{block.text}</h2>;
          if (block.type === "heading3") return <h3 key={block.id} id={block.id} className="scroll-mt-28 pt-3 text-2xl font-bold text-[#30353c]">{block.text}</h3>;
          if (block.type === "paragraph") return <p key={block.id}>{block.text}</p>;
          if (block.type === "bullets") return <ul key={block.id} className="space-y-2 pl-6 marker:text-[#80C900]">{block.items.map((item) => <li key={item} className="list-disc">{item}</li>)}</ul>;
          if (block.type === "quote") return <blockquote key={block.id} className="border-l-4 border-[#80C900] pl-6 text-xl font-medium italic text-[#30353c]">{block.text}{block.attribution ? <footer className="mt-3 text-sm not-italic text-zinc-500">— {block.attribution}</footer> : null}</blockquote>;
          if (block.type === "callout") return <aside key={block.id} className="rounded-2xl bg-[#30353c] p-6 text-white"><h3 className="text-xl font-bold text-[#9fdd38]">{block.title}</h3><p className="mt-2 text-zinc-200">{block.text}</p></aside>;
          return <figure key={block.id}><div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-zinc-100"><Image src={block.src} alt={block.alt} fill sizes="(max-width: 900px) 100vw, 760px" className="object-cover" /></div>{block.caption ? <figcaption className="mt-2 text-sm text-zinc-500">{block.caption}</figcaption> : null}</figure>;
        })}</div>
      </article>
    </div>
    {relatedArticles.length ? <section className="border-t border-zinc-200 bg-[#F7F8FA] px-5 py-14 sm:px-8"><div className="mx-auto max-w-7xl"><h2 className="text-3xl font-black">Related articles</h2><div className="mt-7 grid gap-5 md:grid-cols-3">{relatedArticles.slice(0, 3).map((item) => <Link key={item.id} href={item.href} className="rounded-2xl border border-zinc-200 bg-white p-6 font-bold hover:border-[#80C900]">{item.title}<span className="mt-3 block text-sm font-normal text-[#6aa900]">Read article →</span></Link>)}</div></div></section> : null}
  </Wrapper>;
}
