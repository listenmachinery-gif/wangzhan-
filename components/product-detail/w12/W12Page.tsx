"use client";

import { useEffect, useMemo, useRef } from "react";
import { w12Supports, type W12Content } from "@/lib/product-detail/w12";
import {
  W12Applications,
  W12Compare,
  W12Engineering,
  W12Faq,
  W12Hero,
  W12Models,
  W12Nav,
  W12Quote,
  W12Samples,
  W12Viewer,
} from "./W12Sections";
import { W12Supports } from "./W12Supports";
import { bindW12Interactions } from "./interactions";
import "./w12.css";

type Props = {
  content: W12Content;
  email: string;
  productId: string;
  liveInquiry?: boolean;
  preview?: boolean;
};
export function W12Page(props: Props) {
  return (
    <W12View
      key={props.preview ? JSON.stringify(props.content) : "published"}
      {...props}
    />
  );
}
function W12View({
  content,
  email,
  productId,
  liveInquiry = false,
  preview,
}: Props) {
  const root = useRef<HTMLElement>(null);
  const support = useMemo(() => w12Supports(content), [content]);
  useEffect(
    () =>
      root.current
        ? bindW12Interactions(
            root.current,
            { ...content, media: { ...content.media, support } },
            productId,
            liveInquiry,
          )
        : undefined,
    [content, support, productId, liveInquiry],
  );
  return (
    <main ref={root} className="w12-page" data-preview={preview || undefined}>
      <W12Hero copy={content.copy} media={content.media} spec={content.spec} />
      <W12Nav showSupports={support.length > 0} />
      <W12Models spec={content.spec} />
      <W12Engineering media={content.media} />
      <W12Samples media={content.media} />
      <W12Supports heading={content.supports} items={support} />
      <W12Applications media={content.media} />
      <W12Faq faq={content.faq} />
      <W12Quote email={email} liveInquiry={liveInquiry} />
      <W12Viewer />
      <W12Compare spec={content.spec} />
    </main>
  );
}
