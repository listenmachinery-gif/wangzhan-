"use client";

import { useEffect, useRef } from "react";
import { JH25_SPEC, type JH25Content } from "@/lib/product-detail/jh25";
import {
  JH25Applications,
  JH25Compare,
  JH25Engineering,
  JH25Faq,
  JH25Hero,
  JH25Models,
  JH25Nav,
  JH25Quote,
  JH25Samples,
  JH25Viewer,
} from "./JH25Sections";
import { bindJH25Interactions } from "./interactions";
import "./jh25.css";

type Props = {
  content: JH25Content;
  productId: string;
  liveInquiry?: boolean;
  preview?: boolean;
};

export function JH25Page(props: Props) {
  return (
    <JH25View
      key={props.preview ? JSON.stringify(props.content) : "published"}
      {...props}
    />
  );
}

function JH25View({ content, productId, liveInquiry = false, preview }: Props) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (root.current)
      return bindJH25Interactions(
        root.current,
        content,
        productId,
        liveInquiry,
      );
  }, [content, productId, liveInquiry]);
  const { copy, media, show, faq } = content;
  return (
    <main ref={root} className="jh25-page" data-preview={preview || undefined}>
      <JH25Hero copy={copy} media={media} spec={JH25_SPEC} />
      <JH25Nav show={show} />
      <JH25Models copy={copy} spec={JH25_SPEC} />
      {show.detail && (
        <JH25Engineering copy={copy} media={media} spec={JH25_SPEC} />
      )}
      {show.work && <JH25Samples copy={copy} media={media} />}
      {show.industry && <JH25Applications media={media} />}
      {show.faq && <JH25Faq faq={faq} />}
      <JH25Quote copy={copy} liveInquiry={liveInquiry} />
      <JH25Viewer />
      <JH25Compare spec={JH25_SPEC} />
    </main>
  );
}
