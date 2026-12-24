import { z } from "zod";

export const newsLink = z.string().max(2048).refine((value) =>
  (/^\/(?![\/\\])|^https:\/\/|^#[\w-]+$/.test(value)) && !/[\u0000-\u0020\\]/.test(value),
  "Use a site-relative or HTTPS link.",
);
const mediaSource = newsLink.refine((value) => value.startsWith("/") || (
  value.startsWith("https://") && (process.env.NEXT_PUBLIC_NEWS_IMAGE_HOSTS ?? "").split(",").some((host) => {
    try { return Boolean(host.trim()) && new URL(value).hostname === host.trim(); } catch { return false; }
  })
), "Select a media library image or an approved image host.");

export const newsImageSchema = z.object({
  src: mediaSource,
  alt: z.string().trim().min(1).max(240),
  caption: z.string().max(500).optional(),
  fileName: z.string().max(255).optional(),
  title: z.string().max(240).optional(),
  credit: z.string().max(240).optional(),
  href: newsLink.optional(),
  newTab: z.boolean().optional(),
  lightbox: z.boolean().optional(),
  width: z.number().int().min(10).max(100).optional(),
  alignment: z.enum(["left", "center", "right"]).optional(),
  ratio: z.enum(["original", "16:9", "3:2", "1:1"]).optional(),
  pixelWidth: z.number().int().positive().max(30000).optional(),
  pixelHeight: z.number().int().positive().max(30000).optional(),
}).strict();

export const newsWidgetSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("image"), image: newsImageSchema }).strict(),
  z.object({ kind: z.literal("gallery"), layout: z.enum(["two", "three", "gallery", "image-left", "image-right"]), images: z.array(newsImageSchema).min(1).max(12), text: z.string().max(3000).optional() }).strict(),
  z.object({ kind: z.literal("video"), videoId: z.string().regex(/^[A-Za-z0-9_-]{11}$/), title: z.string().trim().min(1).max(240) }).strict(),
  z.object({ kind: z.literal("cta"), title: z.string().trim().min(1).max(240), href: newsLink }).strict(),
  z.object({ kind: z.literal("callout"), title: z.string().trim().min(1).max(240), text: z.string().trim().min(1).max(3000) }).strict(),
  z.object({ kind: z.literal("faq"), items: z.array(z.object({ question: z.string().trim().min(1).max(240), answer: z.string().trim().min(1).max(3000) }).strict()).min(1).max(30) }).strict(),
  z.object({ kind: z.literal("product"), productId: z.string().min(1).max(160) }).strict(),
]);

export type NewsImage = z.infer<typeof newsImageSchema>;
export type NewsWidget = z.infer<typeof newsWidgetSchema>;
const nodeTypes = [
  "doc", "paragraph", "text", "heading", "hardBreak", "horizontalRule", "bulletList", "orderedList",
  "listItem", "blockquote", "table", "tableRow", "tableCell", "tableHeader", "newsWidget",
] as const;

const markSchema = z.object({
  type: z.enum(["bold", "italic", "strike", "underline", "link"]),
  attrs: z.record(z.string(), z.unknown()).optional(),
}).strict().superRefine((mark, ctx) => {
  if (mark.type === "link" && !newsLink.safeParse(mark.attrs?.href).success) {
    ctx.addIssue({ code: "custom", message: "Invalid article hyperlink." });
  }
});

type RichMark = z.infer<typeof markSchema>;
export type NewsRichNode = {
  type: (typeof nodeTypes)[number];
  attrs?: Record<string, unknown>;
  text?: string;
  marks?: RichMark[];
  content?: NewsRichNode[];
};

const richNodeSchema: z.ZodType<NewsRichNode> = z.lazy(() => z.object({
  type: z.enum(nodeTypes),
  attrs: z.record(z.string(), z.unknown()).optional(),
  text: z.string().max(20000).optional(),
  marks: z.array(markSchema).max(5).optional(),
  content: z.array(richNodeSchema).max(100).optional(),
}).strict());

export const newsRichBodySchema = z.object({
  version: z.literal(1),
  document: richNodeSchema,
}).strict().superRefine(({ document }, ctx) => {
  const anchors = new Set<string>();
  const report = (message: string) => ctx.addIssue({ code: "custom", message });
  const inspect = (node: NewsRichNode, depth: number) => {
    if (depth > 12) { report("Article nesting exceeds 12 levels."); return; }
    if (node.type === "heading") {
      const anchor = node.attrs?.id;
      if (![2, 3, 4].includes(Number(node.attrs?.level))) report("Only H2 through H4 are allowed.");
      if (typeof anchor !== "string" || !/^[a-z0-9][a-z0-9-]{0,154}$/.test(anchor) || anchors.has(anchor)) {
        report("Headings require unique article anchors.");
      } else anchors.add(anchor);
    }
    if (node.type === "newsWidget") {
      const widget = newsWidgetSchema.safeParse(node.attrs?.widget);
      if (!widget.success) report(widget.error.issues[0]?.message ?? "Invalid article block.");
    }
    node.content?.forEach((child) => inspect(child, depth + 1));
  };
  if (document.type !== "doc") report("An article requires a rich text document.");
  inspect(document, 0);
});

export function richText(node: NewsRichNode): string {
  if (node.type === "text") return node.text ?? "";
  return node.content?.map(richText).join(node.type === "paragraph" || node.type === "heading" ? "" : " ") ?? "";
}

export function readMinutes(text: string) {
  return Math.max(1, Math.ceil((text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length ?? 0) / 225));
}

export function richProductIds(node: NewsRichNode): string[] {
  if (node.type === "newsWidget") {
    const widget = newsWidgetSchema.safeParse(node.attrs?.widget);
    return widget.success && widget.data.kind === "product" ? [widget.data.productId] : [];
  }
  return node.content?.flatMap(richProductIds) ?? [];
}

export function salvageRichDocument(value: unknown): NewsRichNode | null {
  const anchors = new Set<string>();
  function convert(raw: unknown, depth: number): NewsRichNode | null {
    if (depth > 12 || !raw || typeof raw !== "object") return null;
    const node = raw as Record<string, unknown>;
    if (!nodeTypes.includes(node.type as NewsRichNode["type"])) return null;
    const parsed = richNodeSchema.safeParse({ ...node, content: undefined });
    if (!parsed.success) return null;
    const item = parsed.data;
    if (item.type === "heading") {
      const anchor = item.attrs?.id;
      if (typeof anchor !== "string" || !/^[a-z0-9][a-z0-9-]{0,154}$/.test(anchor) || anchors.has(anchor) || ![2, 3, 4].includes(Number(item.attrs?.level))) return null;
      anchors.add(anchor);
    }
    if (item.type === "newsWidget" && !newsWidgetSchema.safeParse(item.attrs?.widget).success) return null;
    return Array.isArray(node.content) ? {
      ...item,
      content: node.content.slice(0, 100).flatMap((child) => {
        const converted = convert(child, depth + 1);
        return converted ? [converted] : [];
      }),
    } : item;
  }
  const result = convert(value, 0);
  return result?.type === "doc" ? result : null;
}

export function youtubeVideoId(value: string) {
  if (/^[A-Za-z0-9_-]{11}$/.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    const path = url.pathname.split("/").filter(Boolean);
    const id = url.hostname === "youtu.be" ? path[0]
      : /^(www\.|m\.)?youtube\.com$/.test(url.hostname) ? url.searchParams.get("v") ?? (["embed", "shorts"].includes(path[0]) ? path[1] : null) : null;
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}
