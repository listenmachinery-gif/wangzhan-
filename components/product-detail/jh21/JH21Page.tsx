"use client";

import { useEffect, useRef } from "react";
import { JH21_SPEC, type JH21Content } from "@/lib/product-detail/jh21";
import {
  JH21Applications,
  JH21Compare,
  JH21Engineering,
  JH21Faq,
  JH21Hero,
  JH21Models,
  JH21Nav,
  JH21Quote,
  JH21Samples,
  JH21Viewer,
} from "./JH21Sections";
import { bindJH21Interactions } from "./interactions";
import "./jh21.css";

type Props = {
  content: JH21Content;
  productId: string;
  liveInquiry?: boolean;
  preview?: boolean;
};

export function JH21Page(props: Props) {
  return (
    <JH21View
      key={props.preview ? JSON.stringify(props.content) : "published"}
      {...props}
    />
  );
}

function JH21View({ content, productId, liveInquiry = false, preview }: Props) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (root.current)
      return bindJH21Interactions(
        root.current,
        content,
        productId,
        liveInquiry,
      );
  }, [content, productId, liveInquiry]);
  const { copy, media, show, faq } = content;
  return (
    <main ref={root} className="jh21-page" data-preview={preview || undefined}>
      <JH21Hero copy={copy} media={media} spec={JH21_SPEC} />
      <JH21Nav show={show} />
      <JH21Models copy={copy} spec={JH21_SPEC} />
      {show.detail && (
        <JH21Engineering copy={copy} media={media} spec={JH21_SPEC} />
      )}
      {show.work && <JH21Samples copy={copy} media={media} />}
      {show.industry && <JH21Applications media={media} />}
      {show.faq && <JH21Faq faq={faq} />}
      <JH21Quote copy={copy} liveInquiry={liveInquiry} />
      <JH21Viewer />
      <JH21Compare spec={JH21_SPEC} />
    </main>
  );
}
