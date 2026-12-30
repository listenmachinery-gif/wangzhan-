"use client";

import { useEffect, useRef } from "react";
import type { W11bContent } from "@/lib/product-detail/w11b";
import {
  W11bApplications,
  W11bCompare,
  W11bEngineering,
  W11bFaq,
  W11bHero,
  W11bModels,
  W11bNav,
  W11bQuote,
  W11bSamples,
  W11bViewer,
} from "./W11bSections";
import { bindW11bInteractions } from "./interactions";
import "./w11b.css";

export function W11bPage(props: {
  content: W11bContent;
  email: string;
  preview?: boolean;
}) {
  return (
    <W11bView
      key={props.preview ? JSON.stringify(props.content) : "published"}
      {...props}
    />
  );
}

function W11bView({
  content,
  email,
  preview,
}: {
  content: W11bContent;
  email: string;
  preview?: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  useEffect(
    () =>
      root.current ? bindW11bInteractions(root.current, content) : undefined,
    [content],
  );
  return (
    <main ref={root} className="w11b-page" data-preview={preview || undefined}>
      <W11bHero copy={content.copy} media={content.media} spec={content.spec} />
      <W11bNav />
      <W11bModels spec={content.spec} />
      <W11bEngineering media={content.media} />
      <W11bSamples media={content.media} />
      <W11bApplications media={content.media} />
      <W11bFaq faq={content.faq} />
      <W11bQuote email={email} />
      <W11bViewer />
      <W11bCompare spec={content.spec} />
    </main>
  );
}
