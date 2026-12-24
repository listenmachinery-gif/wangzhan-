import Link from "next/link";
import type { ReactNode } from "react";

import { NewsLightbox } from "@/components/news/NewsLightbox";
import { newsLink, newsWidgetSchema, richText, type NewsImage, type NewsRichNode, type NewsWidget } from "@/lib/news/rich-content";

export type NewsProductCard = { id: string; name: string; href: string; image?: string; description?: string };

export function richHeadings(document: NewsRichNode, includeH4 = false) {
  return document.content?.flatMap((node) => {
    const level = Number(node.attrs?.level);
    if (node.type !== "heading" || typeof node.attrs?.id !== "string" || (level === 4 && !includeH4)) return [];
    return [{ id: node.attrs.id, level, text: richText(node) }];
  }) ?? [];
}

function ArticleImage({ image }: { image: NewsImage }) {
  const margins = image.alignment === "left" ? "mr-auto" : image.alignment === "right" ? "ml-auto" : "mx-auto";
  const aspectRatio = image.ratio === "16:9" ? "16/9" : image.ratio === "3:2" ? "3/2" : image.ratio === "1:1" ? "1" : undefined;
  const element = (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={image.src} alt={image.alt} title={image.title} width={image.pixelWidth} height={image.pixelHeight}
      loading="lazy" decoding="async" style={{ aspectRatio }} className="h-auto w-full bg-[#F7F8FA] object-contain" />
  );
  return <figure className={`min-w-0 max-w-full ${margins}`} style={{ width: `${image.width ?? 100}%` }}>
    {image.href ? <a href={image.href} target={image.newTab ? "_blank" : undefined} rel={image.newTab ? "noopener noreferrer" : undefined}>{element}</a> : element}
    {image.caption || image.credit ? <figcaption className="mt-2 text-sm leading-relaxed text-[#595E66]">{[image.caption, image.credit].filter(Boolean).join(" · ")}</figcaption> : null}
    {image.lightbox ? <NewsLightbox src={image.src} alt={image.alt} /> : null}
  </figure>;
}

export function ArticleProduct({ product }: { product: NewsProductCard }) {
  return <Link href={product.href} className="flex flex-wrap items-center gap-4 rounded-lg border bg-white p-4 font-semibold hover:border-[#80C900]">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {product.image ? <img src={product.image} alt="" loading="lazy" width={120} height={90} className="aspect-[4/3] object-contain" /> : null}
    <span>{product.name}<span className="ml-2 text-[#426600]" aria-hidden>→</span></span>
  </Link>;
}

function Widget({ widget, products, hiddenProducts }: { widget: NewsWidget; products: NewsProductCard[]; hiddenProducts: boolean }) {
  switch (widget.kind) {
    case "image": return <ArticleImage image={widget.image} />;
    case "gallery": {
      const side = widget.layout === "image-left" || widget.layout === "image-right";
      const figures = <div className={`grid min-w-0 items-start gap-4 ${side ? "" : widget.layout === "two" ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
        {widget.images.map((image, index) => <ArticleImage key={`${image.src}-${index}`} image={image} />)}
      </div>;
      return side ? <div className="grid items-center gap-6 sm:grid-cols-2">
        <div className={widget.layout === "image-right" ? "sm:order-2" : ""}>{figures}</div>
        <p className="whitespace-pre-line">{widget.text}</p>
      </div> : figures;
    }
    case "video": return <iframe title={widget.title} src={`https://www.youtube-nocookie.com/embed/${widget.videoId}`} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="aspect-video w-full rounded-lg border" />;
    case "cta": return <a href={widget.href} className="inline-flex rounded bg-[#80C900] px-5 py-3 font-semibold text-[#202900] hover:bg-[#73b500]">{widget.title} →</a>;
    case "callout": return <aside className="border-l-4 border-[#80C900] bg-[#F7F8FA] p-5"><p className="font-bold">{widget.title}</p><p className="mt-2 whitespace-pre-line">{widget.text}</p></aside>;
    case "faq": return <div className="divide-y rounded border">{widget.items.map((item, index) => <details key={index} className="p-4"><summary className="cursor-pointer font-semibold">{item.question}</summary><p className="mt-3 whitespace-pre-line">{item.answer}</p></details>)}</div>;
    case "product": {
      const product = products.find((item) => item.id === widget.productId);
      return product && !hiddenProducts ? <ArticleProduct product={product} /> : null;
    }
  }
}

function textWithMarks(node: NewsRichNode) {
  return (node.marks ?? []).reduce<ReactNode>((text, mark) => {
    switch (mark.type) {
      case "bold": return <strong>{text}</strong>;
      case "italic": return <em>{text}</em>;
      case "underline": return <u>{text}</u>;
      case "strike": return <s>{text}</s>;
      case "link": {
        const href = newsLink.safeParse(mark.attrs?.href);
        return href.success ? <a href={href.data} className="font-medium text-[#426600] underline decoration-[#80C900] underline-offset-2">{text}</a> : text;
      }
    }
  }, node.text ?? "");
}

function positiveSpan(input: unknown) {
  return typeof input === "number" && Number.isInteger(input) && input > 1 ? Math.min(input, 20) : undefined;
}

export function RichArticleBody({ document, products = [], hiddenProducts = false }: { document: NewsRichNode; products?: NewsProductCard[]; hiddenProducts?: boolean }) {
  function draw(node: NewsRichNode, key: string): ReactNode {
    const children = () => node.content?.map((child, index) => draw(child, `${key}-${index}`));
    const alignment = node.attrs?.textAlign;
    const style = alignment === "center" || alignment === "right" || alignment === "left" ? { textAlign: alignment } as const : undefined;
    switch (node.type) {
      case "doc": return <div className="space-y-5 break-words">{children()}</div>;
      case "text": return <span key={key}>{textWithMarks(node)}</span>;
      case "paragraph": return <p key={key} style={style}>{children()}</p>;
      case "heading": {
        const level = Number(node.attrs?.level);
        const Tag = level === 4 ? "h4" : level === 3 ? "h3" : "h2";
        const scale = level === 4 ? "text-xl" : level === 3 ? "text-xl sm:text-2xl" : "text-2xl sm:text-[32px]";
        return <Tag key={key} id={String(node.attrs?.id ?? "")} style={style} tabIndex={-1} className={`scroll-mt-28 pt-7 font-bold leading-tight text-[#30353c] ${scale}`}>{children()}</Tag>;
      }
      case "hardBreak": return <br key={key} />;
      case "horizontalRule": return <hr key={key} />;
      case "bulletList": return <ul key={key} className="list-disc space-y-1 pl-6 marker:text-[#426600]">{children()}</ul>;
      case "orderedList": return <ol key={key} start={positiveSpan(node.attrs?.start)} className="list-decimal space-y-1 pl-6">{children()}</ol>;
      case "listItem": return <li key={key}>{children()}</li>;
      case "blockquote": return <blockquote key={key} className="border-l-4 border-[#80C900] pl-5 italic">{children()}</blockquote>;
      case "table": return <div key={key} role="region" tabIndex={0} aria-label="Article data table" className="max-w-full overflow-x-auto"><table className="w-full min-w-[420px] border-collapse text-left text-base"><tbody>{children()}</tbody></table></div>;
      case "tableRow": return <tr key={key}>{children()}</tr>;
      case "tableCell": return <td key={key} colSpan={positiveSpan(node.attrs?.colspan)} rowSpan={positiveSpan(node.attrs?.rowspan)} className="border p-3">{children()}</td>;
      case "tableHeader": return <th key={key} scope="col" colSpan={positiveSpan(node.attrs?.colspan)} rowSpan={positiveSpan(node.attrs?.rowspan)} className="border bg-[#F7F8FA] p-3">{children()}</th>;
      case "newsWidget": {
        const widget = newsWidgetSchema.safeParse(node.attrs?.widget);
        return widget.success ? <div key={key} className="py-2"><Widget widget={widget.data} products={products} hiddenProducts={hiddenProducts} /></div> : null;
      }
    }
  }
  return draw(document, "document");
}
