"use client";

import { useEffect, useRef } from "react";
import type { PressContent } from "@/lib/product-detail/press";
import {
  PressApplications,
  PressCompare,
  PressEngineering,
  PressFaq,
  PressHero,
  PressModels,
  PressNav,
  PressQuote,
  PressSamples,
  PressViewer,
} from "./PressSections";
import { bindPressInteractions } from "./interactions";
import "./press.css";

type Props = {
  content: PressContent;
  productId: string;
  liveInquiry?: boolean;
  preview?: boolean;
};

export function PressPage(props: Props) {
  return (
    <PressView
      key={props.preview ? JSON.stringify(props.content) : "published"}
      {...props}
    />
  );
}

function PressView({
  content,
  productId,
  preview,
  liveInquiry = false,
}: Props) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (root.current)
      return bindPressInteractions(
        root.current,
        content,
        productId,
        liveInquiry,
      );
  }, [content, productId, liveInquiry]);

  return (
    <main ref={root} className="press-page" data-preview={preview || undefined}>
      <PressHero {...content} />
      <PressNav show={content.show} />
      <PressModels {...content} />
      {content.show.detail && <PressEngineering {...content} />}
      {content.show.work && <PressSamples {...content} />}
      {content.show.industry && <PressApplications {...content} />}
      {content.show.faq && <PressFaq faq={content.faq} />}
      <PressQuote copy={content.copy} liveInquiry={liveInquiry} />
      <PressViewer />
      <PressCompare spec={content.spec} />
    </main>
  );
}
