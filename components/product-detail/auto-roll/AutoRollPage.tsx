"use client";

import { useEffect, useRef } from "react";
import type { AutoRollContent } from "@/lib/product-detail/auto-roll";
import {
  AutoRollApplications,
  AutoRollCompare,
  AutoRollEngineering,
  AutoRollFaq,
  AutoRollHero,
  AutoRollModels,
  AutoRollNav,
  AutoRollQuote,
  AutoRollSamples,
  AutoRollViewer,
} from "./AutoRollSections";
import { bindAutoRollInteractions } from "./interactions";
import "./auto-roll.css";

type Props = { content: AutoRollContent; email: string; preview?: boolean };
export function AutoRollPage(props: Props) {
  return (
    <AutoRollView
      key={props.preview ? JSON.stringify(props.content) : "published"}
      {...props}
    />
  );
}

function AutoRollView({ content, email, preview }: Props) {
  const root = useRef<HTMLElement>(null);
  useEffect(
    () =>
      root.current
        ? bindAutoRollInteractions(root.current, content)
        : undefined,
    [content],
  );
  return (
    <main
      ref={root}
      className="auto-roll-page"
      data-preview={preview || undefined}
    >
      <AutoRollHero
        copy={content.copy}
        media={content.media}
        spec={content.spec}
      />
      <AutoRollNav />
      <AutoRollModels spec={content.spec} copy={content.copy} />
      <AutoRollEngineering media={content.media} copy={content.copy} />
      <AutoRollSamples media={content.media} copy={content.copy} />
      <AutoRollApplications media={content.media} />
      <AutoRollFaq faq={content.faq} copy={content.copy} />
      <AutoRollQuote email={email} copy={content.copy} />
      <AutoRollViewer />
      <AutoRollCompare spec={content.spec} />
    </main>
  );
}
