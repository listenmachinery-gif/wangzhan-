"use client";

import { useEffect, useRef } from "react";
import type { TrContent } from "@/lib/product-detail/tr";
import {
  TrApplications,
  TrCompare,
  TrEngineering,
  TrFaq,
  TrHero,
  TrModels,
  TrNav,
  TrQuote,
  TrSamples,
  TrViewer,
} from "./TrSections";
import { bindTrInteractions } from "./interactions";
import "./tr.css";

export function TrPage({
  content,
  email,
  preview = false,
}: {
  content: TrContent;
  email: string;
  preview?: boolean;
}) {
  // Rebuild presentation state when the Page Builder previews a different draft.
  return (
    <TrView
      key={preview ? JSON.stringify(content) : "published"}
      content={content}
      email={email}
      preview={preview}
    />
  );
}

function TrView({
  content,
  email,
  preview,
}: {
  content: TrContent;
  email: string;
  preview: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  useEffect(
    () =>
      root.current ? bindTrInteractions(root.current, content) : undefined,
    [content],
  );
  return (
    <main ref={root} className="tr-page" data-preview={preview || undefined}>
      <TrHero copy={content.copy} media={content.media} />
      <TrNav />
      <TrModels spec={content.spec} />
      <TrEngineering media={content.media} />
      <TrSamples media={content.media} />
      <TrApplications media={content.media} />
      <TrFaq faq={content.faq} />
      <TrQuote email={email} />
      <TrViewer />
      <TrCompare spec={content.spec} />
    </main>
  );
}
