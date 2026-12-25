"use client";

import { FormEvent, useEffect, useState, type Ref } from "react";
import { Send } from "lucide-react";
import { useInquiryTracking } from "@/components/analytics/useInquiryTracking";
import { CATEGORY_QUOTE_EVENT, type CategoryQuoteDetail } from "@/components/category-page/CategoryInteractive";
import type { ProductCategory } from "@/data/products";

type InquiryFormProps = {
  productCategories: ProductCategory[];
  productOptions?: string[];
  selectableProducts?: { id: string; slug: string; name: string }[];
  eyebrow?: string;
  heading?: string;
  description?: string;
  privacyText?: string;
  variant?: "default" | "homepage";
  firstInputRef?: Ref<HTMLInputElement>;
  headingLevel?: "h2" | "h3";
  submitLabel?: string;
  textKeys?: Partial<Record<"eyebrow" | "heading" | "description" | "privacy" | "submit", string>>;
  inquiryContext?: {
    categorySlug: string;
    categoryName: string;
    productId?: string;
    productSlug?: string;
    productName?: string;
  };
};

type SubmitState = "idle" | "sending" | "success" | "error";

function getText(value: FormDataEntryValue | undefined) {
  return typeof value === "string" ? value.trim() : "";
}

function buildMailto(formData: FormData) {
  const name = getText(formData.get("name") ?? undefined);
  const email = getText(formData.get("email") ?? undefined);
  const whatsapp = getText(formData.get("whatsapp") ?? undefined);
  const productInterest = getText(formData.get("productInterest") ?? undefined);
  const categoryName = getText(formData.get("categoryName") ?? undefined);
  const categorySlug = getText(formData.get("categorySlug") ?? undefined);
  const productSlug = getText(formData.get("productSlug") ?? undefined);
  const productId = getText(formData.get("productId") ?? undefined);
  const productName = getText(formData.get("productName") ?? undefined);
  const destinationCountry = getText(formData.get("destinationCountry") ?? undefined);
  const requirement = getText(formData.get("requirement") ?? undefined);
  const subject = `New ZYRON inquiry from ${name || "website visitor"}`;
  const body = [
    `Name: ${name}`,
    `Email: ${email}`,
    `WhatsApp / Phone: ${whatsapp || "-"}`,
    `Product Interest: ${productInterest || "-"}`,
    `Category: ${categoryName || "-"}${categorySlug ? ` (${categorySlug})` : ""}`,
    `Product Slug: ${productSlug || "-"}`,
    `Product ID: ${productId || "-"}`,
    `Product Name: ${productName || "-"}`,
    `Destination Country: ${destinationCountry || "-"}`,
    "",
    "Production Requirement:",
    requirement,
  ].join("\n");

  return `mailto:info@zyroncnc.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function InquiryForm({
  productCategories,
  productOptions,
  selectableProducts,
  eyebrow = "Inquiry Form",
  heading = "Tell us what you need.",
  description,
  privacyText,
  variant = "default",
  firstInputRef,
  headingLevel = "h2",
  submitLabel = "Send Inquiry",
  textKeys,
  inquiryContext,
}: InquiryFormProps) {
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("");
  const { trackStart, trackSuccessfulSubmit } = useInquiryTracking("general-inquiry");
  const homepage = variant === "homepage";
  const Heading = headingLevel;
  const options = productOptions ?? productCategories.map((category) => category.name);
  const defaultProductName = inquiryContext?.productName || (homepage || selectableProducts ? "" : options[0] || "");
  const [selectedProduct, setSelectedProduct] = useState({
    id: inquiryContext?.productId || "",
    slug: inquiryContext?.productSlug || "",
    name: defaultProductName,
  });

  useEffect(() => {
    if (!inquiryContext) return;
    const handleQuote = (event: Event) => {
      const detail = (event as CustomEvent<CategoryQuoteDetail>).detail;
      if (!detail || detail.categorySlug !== inquiryContext.categorySlug) return;
      const current = selectableProducts?.find((product) => product.slug === detail.productSlug);
      if (selectableProducts && !current) return;
      setSelectedProduct(current ?? { id: detail.productId, slug: detail.productSlug, name: detail.productName });
    };
    window.addEventListener(CATEGORY_QUOTE_EVENT, handleQuote);
    return () => window.removeEventListener(CATEGORY_QUOTE_EVENT, handleQuote);
  }, [inquiryContext, selectableProducts]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitState("sending");
    setMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());
    const fallbackMailto = buildMailto(formData);
    const honeypot = getText(formData.get("website") ?? undefined);

    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { message?: string };

      if (selectableProducts && response.status === 400) {
        setSubmitState("error");
        setMessage(result.message || "Check the selected machine and try again.");
        return;
      }
      if (!response.ok) {
        throw new Error(result.message || "Inquiry could not be sent.");
      }

      setSubmitState("success");
      setMessage(result.message || "Inquiry sent successfully. Our team will reply soon.");
      trackSuccessfulSubmit(honeypot);
      form.reset();
      setSelectedProduct({ id: "", slug: "", name: homepage || selectableProducts ? "" : options[0] || "" });
    } catch {
      setSubmitState("error");
      setMessage(
        "Direct email delivery is being configured. Your email app has been opened with the inquiry details, or you can send them to info@zyroncnc.com.",
      );
      window.location.href = fallbackMailto;
    }
  }

  return (
    <form onSubmit={handleSubmit} onFocusCapture={trackStart} className={`rounded-md bg-white p-7 text-neutral-950 shadow-sm lg:p-9 ${homepage ? "border border-white/10" : ""}`}>
      {inquiryContext ? <>
        <input type="hidden" name="categorySlug" value={inquiryContext.categorySlug} />
        <input type="hidden" name="categoryName" value={inquiryContext.categoryName} />
        <input type="hidden" name="productId" value={selectedProduct.id} />
        <input type="hidden" name="productSlug" value={selectedProduct.slug} />
        <input type="hidden" name="productName" value={selectedProduct.name} />
      </> : null}
      {eyebrow ? <p data-page-text={textKeys?.eyebrow} className="text-sm font-semibold uppercase tracking-[0.18em] text-ignition">{eyebrow}</p> : null}
      <Heading data-page-text={textKeys?.heading} className={`${eyebrow ? "mt-3" : ""} text-3xl font-semibold text-neutral-950`}>{heading}</Heading>
      {description ? <p data-page-text={textKeys?.description} className="mt-3 text-sm leading-6 text-neutral-600">{description}</p> : null}
      <div className="mt-7 grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold text-neutral-700">
          {homepage ? "Your Name *" : "Name"}
          <input
            ref={firstInputRef}
            name="name"
            required
            className="h-11 rounded-sm border border-neutral-200 px-3 font-normal outline-none transition focus:border-ignition"
            placeholder={homepage ? "Enter your name" : "Your name"}
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-neutral-700">
          {homepage ? "Business Email *" : "Email"}
          <input
            name="email"
            type="email"
            required
            className="h-11 rounded-sm border border-neutral-200 px-3 font-normal outline-none transition focus:border-ignition"
            placeholder="name@company.com"
          />
        </label>
        {!homepage ? (
          <label className="grid gap-2 text-sm font-semibold text-neutral-700">
            WhatsApp / Phone
            <input
              name="whatsapp"
              className="h-11 rounded-sm border border-neutral-200 px-3 font-normal outline-none transition focus:border-ignition"
              placeholder="+86 156 5553 7083"
            />
          </label>
        ) : null}
        <label className="grid gap-2 text-sm font-semibold text-neutral-700">
          {homepage ? "Machine Interest *" : "Product Interest"}
          <select
            name="productInterest"
            required={homepage}
            value={selectedProduct.name}
            onChange={(event) => {
              const name = event.target.value;
              if (!selectableProducts) {
                setSelectedProduct((current) => ({ ...current, name }));
                return;
              }
              const product = selectableProducts.find((item) => item.name === name);
              setSelectedProduct(product ?? { name, id: "", slug: "" });
            }}
            className="h-11 rounded-sm border border-neutral-200 px-3 font-normal outline-none transition focus:border-ignition"
          >
            {homepage || selectableProducts ? <option value="" disabled={homepage}>{homepage ? "Select a machine category" : "Select a machine (optional)"}</option> : null}
            {options.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
        {!homepage ? (
          <label className="grid gap-2 text-sm font-semibold text-neutral-700 md:col-span-2">
            Destination Country
            <input
              name="destinationCountry"
              className="h-11 rounded-sm border border-neutral-200 px-3 font-normal outline-none transition focus:border-ignition"
              placeholder="Country / region"
            />
          </label>
        ) : null}
        <label className="grid gap-2 text-sm font-semibold text-neutral-700 md:col-span-2">
          {homepage ? "Your Requirements *" : "Production Requirement"}
          <textarea
            name="requirement"
            required
            maxLength={homepage ? 3000 : 10000}
            className="min-h-32 rounded-sm border border-neutral-200 px-3 py-3 font-normal outline-none transition focus:border-ignition"
            placeholder={homepage ? "Tell us about your materials, thickness, working length, production capacity, or other requirements." : "Material, thickness, working length, daily output, voltage, and any optional configuration."}
          />
        </label>
      </div>
      <div className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <button
        type="submit"
        disabled={submitState === "sending"}
        className="mt-6 inline-flex items-center gap-2 rounded-sm bg-ignition px-5 py-3 text-sm font-semibold text-white transition hover:bg-neon disabled:cursor-not-allowed disabled:opacity-65"
      >
        <span data-page-text={textKeys?.submit}>{submitState === "sending" ? "Sending..." : submitLabel}</span>
        <Send size={16} />
      </button>
      {privacyText ? <p data-page-text={textKeys?.privacy} className="mt-4 text-xs leading-5 text-neutral-500">{privacyText}</p> : null}
      {message ? (
        <p className={`mt-4 text-sm leading-6 ${submitState === "success" ? "text-green-700" : "text-red-600"}`}>
          {message}
        </p>
      ) : null}
    </form>
  );
}
