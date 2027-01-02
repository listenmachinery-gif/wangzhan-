"use client";

import { foldingSeriesCodes, isFoldingMachine } from "@/lib/product-detail/folding";
import { isHydraulicPressBrake } from "@/lib/product-detail/hydraulic-press-brake-copy";
import { WS_SLUG } from "@/lib/product-detail/ws-specs";
import { QWS_SLUG } from "@/lib/product-detail/qws-specs";
import { DWS_SLUG } from "@/lib/product-detail/dws-specs";
import { HWS_SLUG } from "@/lib/product-detail/hws-specs";
import { WC67K_SLUG, WC67Y_SLUG } from "@/lib/product-detail/worktable-brake-specs";
import { WE67K_SLUG } from "@/lib/product-detail/we67k";
import { FOOT_SHEAR_SLUG, type WorkshopSpace } from "@/lib/product-detail/q11-foot";
import { formatNumber, quoteRequirement } from "@/lib/product-detail/qc11k";
import { useInquiryTracking } from "@/components/analytics/useInquiryTracking";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";

import type { ProductDetailPageContent } from "@/lib/product-detail/schema";
import { SMALL_ELECTRIC_PRODUCT_DATA_SLUG, productPublicPath, productPublicSlug } from "@/lib/products/public-product-url";

type QuoteContent = ProductDetailPageContent["sections"]["request-a-quote"];
type SubmitState = "idle" | "sending" | "success" | "error";

function value(form: FormData, key: string) {
  const item = form.get(key);
  return typeof item === "string" ? item.trim() : "";
}

type Qc11kSelection = { family?: "QC11K" | "QC12Y" | "Q11G" | "Q11" | "WE67K" | "WC67K" | "WC67Y" | "HWS" | "DWS" | "QWS" | "WS"; workshopSpace?: WorkshopSpace; alternativeBackgauges?: boolean; outsideRating?: boolean; engineeringReview?: boolean; model: string | null; options?: string[]; requestedSize?: { thickness: number; length: number } };

export function ProductDetailInquiry({ content, productName, productId, slug, qc11k, ui }: { ui?: ProductDetailPageContent["qc11kUi"]; content: QuoteContent; productName: string; productId: string; slug: string; qc11k?: Qc11kSelection }) {
  const [state, setState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("");
  const publicSlug = productPublicSlug(slug);
  const publicPath = productPublicPath(slug);
  const modelSeries = isFoldingMachine(slug) ? foldingSeriesCodes[slug] : undefined;
  const smallShear = Boolean(qc11k && slug === SMALL_ELECTRIC_PRODUCT_DATA_SLUG);
  const foot = Boolean(qc11k && slug === FOOT_SHEAR_SLUG);
  const tracking = useInquiryTracking(qc11k && slug === WS_SLUG ? "ws-product-detail" : qc11k && slug === QWS_SLUG ? "qws-product-detail" : qc11k && slug === DWS_SLUG ? "dws-product-detail" : qc11k && slug === HWS_SLUG ? "hws-product-detail" : qc11k && slug === WC67Y_SLUG ? "wc67y-product-detail" : qc11k && slug === WC67K_SLUG ? "wc67k-product-detail" : qc11k && slug === WE67K_SLUG ? "we67k-product-detail" : foot ? "q11-foot-product-detail" : smallShear ? "q11g-small-product-detail" : qc11k?.family === "Q11G" ? "q11g-energy-product-detail" : qc11k?.family === "QC12Y" ? "qc12y-product-detail" : "qc11k-product-detail", slug);
  const verifyIdentity = Boolean(qc11k || modelSeries) || isHydraulicPressBrake(slug);

  function requirementText(data: FormData) {
    if (!qc11k) return value(data, "requirement");
    const { workshopSpace } = qc11k;
    const requirement = String(data.get("requirement") ?? "");
    const withWorkshop = workshopSpace
      ? `Available floor area for layout review: ${formatNumber(workshopSpace.length)} × ${formatNumber(workshopSpace.depth)} mm\n\n${requirement}`
      : requirement;
    return quoteRequirement(withWorkshop, qc11k.model, qc11k.options ?? [], qc11k.requestedSize, qc11k.family,
      qc11k.engineeringReview, qc11k.alternativeBackgauges, smallShear || foot, qc11k.outsideRating);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    if (verifyIdentity && !productId) {
      setState("error");
      setMessage("Select your machine again before sending the inquiry.");
      return;
    }
    const form = event.currentTarget;
    const data = new FormData(form);
    setState("sending");
    setMessage("");
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: value(data, "name"),
          company: value(data, "company"),
          email: value(data, "email"),
          whatsapp: value(data, "phone"),
          country: value(data, "country"),
          destinationCountry: value(data, "country"),
          productInterest: productName,
          productId,
          productSlug: publicSlug,
          productName,
          ...(modelSeries ? { modelSeries } : {}),
          requirement: requirementText(data),
          sourcePage: publicPath,
          website: value(data, "website"),
        }),
      });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message || "Inquiry could not be sent.");
      if (qc11k) tracking.trackSuccessfulSubmit(value(data, "website"));
      setState("success");
      setMessage(ui ? content.successMessage : result.message || content.successMessage);
      form.reset();
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Inquiry could not be sent. Please try again.");
    }
  }

  const fields = content.fields;
  return (
    <form aria-label={`Request a quote for ${productName}`} onSubmit={submit} onFocus={qc11k ? tracking.trackStart : undefined} noValidate={!verifyIdentity} className={qc11k ? "qc-inquiry" : "bg-white p-6 text-[#22262B] shadow-[0_24px_70px_rgba(10,18,24,0.18)] sm:p-8 lg:p-10"}>
      {verifyIdentity ? <><input type="hidden" name="productId" value={productId} /><input type="hidden" name="productSlug" value={publicSlug} /><input type="hidden" name="productName" value={productName} /></> : null}
      {modelSeries ? <input type="hidden" name="modelSeries" value={modelSeries} /> : null}
      <input className="sr-only" readOnly name="productInterest" value={productName} />
      <input className="sr-only" readOnly name="sourcePage" value={publicPath} />
      {!qc11k ? <><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5F9500]">Request a Quote</p>
      <h3 className="mt-3 text-3xl font-semibold tracking-tight">{content.formHeading}</h3>
      <p className="mt-3 leading-7 text-neutral-600">{content.formDescription}</p></> : null}
      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {(["name", "company", "email", "phone", "country"] as const).map((key) => (
          <label key={key} className="grid gap-2 text-sm font-semibold text-neutral-700">
            {fields[key].label}{fields[key].required ? " *" : ""}
            <input name={key} type={key === "email" ? "email" : "text"} required={fields[key].required} placeholder={fields[key].placeholder} className="min-h-11 border border-neutral-300 px-3 font-normal outline-none transition focus:border-[#80C900] focus:ring-2 focus:ring-[#80C900]/20" />
          </label>
        ))}
        <label className="grid gap-2 text-sm font-semibold text-neutral-700 sm:col-span-2">
          {fields.requirement.label}{fields.requirement.required ? " *" : ""}
          <textarea name="requirement" required={fields.requirement.required} maxLength={qc11k ? 9_000 : 10_000} placeholder={fields.requirement.placeholder} className="min-h-36 border border-neutral-300 px-3 py-3 font-normal outline-none transition focus:border-[#80C900] focus:ring-2 focus:ring-[#80C900]/20" />
        </label>
      </div>
      <label className="sr-only" aria-hidden>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <button type="submit" disabled={state === "sending"} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[#80C900] px-6 text-sm font-semibold text-[#15191D] transition hover:bg-[#91DF12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80C900] disabled:opacity-60">
        {state === "sending" ? ui?.sending ?? "SENDING..." : content.submitLabel}<ArrowRight aria-hidden size={17} />
      </button>
      {qc11k ? <p className="qc-privacy">{ui?.privacyText ?? "See how ZYRON handles your information in our"} <Link href="/privacy">{ui?.privacyLink ?? "Privacy Policy"}</Link>.</p> : null}
      {message ? <p role="status" className={`mt-4 text-sm ${state === "success" ? "text-green-700" : "text-red-700"}`}>{message}</p> : null}
    </form>
  );
}

