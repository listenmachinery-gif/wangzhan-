import { describe, expect, it } from "vitest";

import { newsRichBodySchema, newsWidgetSchema, readMinutes, richText, salvageRichDocument, youtubeVideoId } from "@/lib/news/rich-content";
import { createNewsArticleDocument } from "@/lib/news/schema";
import { publishedNewsFromPageRow } from "@/lib/news/view";

const text = (value: string) => ({ type: "text", text: value });
const heading = (id: string, level = 2) => ({ type: "heading", attrs: { id, level }, content: [text("The same heading")] });
const doc = (...nodes: unknown[]) => ({ version: 1, document: { type: "doc", content: nodes } });

describe("news rich documents", () => {
  it("accepts repeated headings with distinct anchors while rejecting duplicate IDs and H1", () => {
    expect(newsRichBodySchema.safeParse(doc(heading("first"), heading("second", 3))).success).toBe(true);
    expect(newsRichBodySchema.safeParse(doc(heading("first"), heading("first", 3))).success).toBe(false);
    expect(newsRichBodySchema.safeParse(doc(heading("first", 1))).success).toBe(false);
  });

  it("rejects unsafe URLs, arbitrary embeds, and unapproved external images", () => {
    const link = { ...text("link"), marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] };
    expect(newsRichBodySchema.safeParse(doc({ type: "paragraph", content: [link] })).success).toBe(false);
    expect(newsWidgetSchema.safeParse({ kind: "image", image: { src: "//outside.test/img.jpg", alt: "Image" } }).success).toBe(false);
    expect(newsWidgetSchema.safeParse({ kind: "video", videoId: "https://outside.test/a", title: "Video" }).success).toBe(false);
    expect(youtubeVideoId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeVideoId("https://youtube.com.outside.test/watch?v=dQw4w9WgXcQ")).toBeNull();
  });

  it("keeps recognized blocks readable when a legacy snapshot has an unknown block", () => {
    const recovered = salvageRichDocument(doc({ type: "unknown" }, heading("working")).document);
    expect(recovered?.content).toHaveLength(1);
    expect(richText(recovered!)).toBe("The same heading");
    expect(readMinutes("word ".repeat(226))).toBe(2);
  });

  it("keeps a scheduled snapshot private until its scheduled UTC time", () => {
    const prior = createNewsArticleDocument({ title: "Scheduled News", slug: "scheduled-news", category: "MACHINE_EXPERTISE" });
    const snapshot = { ...prior, nodes: prior.nodes.map((node) => ({
      ...node, content: { ...(node.content as object), scheduledAt: new Date(Date.now() + 3600000).toISOString() },
    })) };
    const row = { id: "id", slug: "news-scheduled-news", status: "PUBLISHED", updatedAt: new Date(), publishedAt: new Date(), publishedContent: snapshot };
    expect(publishedNewsFromPageRow(row)).toBeNull();
    expect(publishedNewsFromPageRow(row, true)?.title).toBe("Scheduled News");
  });
});
