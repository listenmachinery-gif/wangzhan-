"use client";

import { ArrowRight } from "lucide-react";
import { useMemo, useState, type CSSProperties, type FormEvent } from "react";

import styles from "@/components/products/ProductInquiry.module.css";
import {
  normalizeProductInquiryContent,
  type ProductInquiryContent,
} from "@/lib/product-inquiry/config";

type SubmitState = "idle" | "sending" | "success" | "error";
type FieldKey = keyof ProductInquiryContent["fields"];
type FieldErrors = Partial<Record<FieldKey, string>>;

function value(formData: FormData, name: string) {
  const item = formData.get(name);
  return typeof item === "string" ? item.trim() : "";
}

function validate(content: ProductInquiryContent, formData: FormData) {
  const mapping: Record<FieldKey, string> = {
    fullName: "name",
    companyName: "company",
    businessEmail: "email",
    countryRegion: "country",
    machineInterest: "productInterest",
    projectRequirements: "requirement",
  };
  const errors: FieldErrors = {};
  (Object.keys(mapping) as FieldKey[]).forEach((key) => {
    if (content.fields[key].required && !value(formData, mapping[key])) errors[key] = `${content.fields[key].label} is required.`;
  });
  const email = value(formData, "email");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.businessEmail = "Enter a valid business email.";
  return errors;
}

export function ProductInquiry({ content }: { content: ProductInquiryContent }) {
  const normalized = useMemo(() => normalizeProductInquiryContent(content), [content]);
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  if (!normalized.enabled) return null;

  const appearance = normalized.appearance;
  const variables = {
    "--pi-background": appearance.backgroundColor,
    "--pi-surface": appearance.surfaceColor,
    "--pi-text": appearance.textColor,
    "--pi-muted": appearance.mutedTextColor,
    "--pi-accent": appearance.accentColor,
    "--pi-border": appearance.borderColor,
    "--pi-input": appearance.inputColor,
    "--pi-max-width": `${appearance.maxWidth}px`,
    "--pi-padding-y": `${appearance.paddingY}px`,
    "--pi-title-size": `${appearance.titleSize}px`,
    "--pi-form-title-size": `${appearance.formTitleSize}px`,
    "--pi-body-size": `${appearance.bodySize}px`,
    "--pi-radius": `${appearance.cardRadius}px`,
  } as CSSProperties;
  const services = normalized.services.filter((service) => service.enabled);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitState === "sending") return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    const nextErrors = validate(normalized, formData);
    setErrors(nextErrors);
    setMessage("");
    if (Object.keys(nextErrors).length) {
      setSubmitState("error");
      return;
    }
    setSubmitState("sending");
    const payload = {
      name: value(formData, "name"),
      company: value(formData, "company"),
      email: value(formData, "email"),
      country: value(formData, "country"),
      productInterest: value(formData, "productInterest"),
      requirement: value(formData, "requirement"),
      website: value(formData, "website"),
      sourcePage: "/products",
    };
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message || "Inquiry could not be sent. Please try again.");
      setSubmitState("success");
      setMessage(result.message || normalized.successMessage);
      form.reset();
    } catch (error) {
      setSubmitState("error");
      setMessage(error instanceof Error ? error.message : "Inquiry could not be sent. Please try again.");
    }
  }

  function fieldError(key: FieldKey) {
    return errors[key] ? <span className={styles.error} id={`product-inquiry-${key}-error`}>{errors[key]}</span> : null;
  }

  return (
    <section className={styles.section} style={variables} data-testid="product-inquiry">
      <div className={styles.inner}>
        <div className={styles.content}>
          <p className={styles.eyebrow}>{normalized.eyebrow}<span aria-hidden /></p>
          <h2>{normalized.headingPrefix} <span data-accent="true">{normalized.headingAccent}</span> {normalized.headingSuffix}</h2>
          <p className={styles.description}>{normalized.description}</p>
          <div className={styles.services}>
            {services.map((service) => (
              <article key={service.id} data-testid="product-inquiry-service">
                <span>{service.number}</span>
                <div><h3>{service.title}</h3><p>{service.description}</p></div>
              </article>
            ))}
          </div>
          <div className={styles.tip}><strong>{normalized.tipHeading}</strong><p>{normalized.tipDescription}</p></div>
        </div>

        <form className={styles.form} onSubmit={submit} aria-label="Request a quote" noValidate>
          <p className={styles.formEyebrow}>{normalized.formEyebrow}</p>
          <h3>{normalized.formHeading}</h3>
          <p className={styles.formDescription}>{normalized.formDescription}</p>
          <div className={styles.fields}>
            <label>{normalized.fields.fullName.label}{normalized.fields.fullName.required ? " *" : ""}
              <input name="name" required={normalized.fields.fullName.required} placeholder={normalized.fields.fullName.placeholder} aria-describedby={errors.fullName ? "product-inquiry-fullName-error" : undefined} />
              {fieldError("fullName")}
            </label>
            <label>{normalized.fields.companyName.label}{normalized.fields.companyName.required ? " *" : ""}
              <input name="company" required={normalized.fields.companyName.required} placeholder={normalized.fields.companyName.placeholder} aria-describedby={errors.companyName ? "product-inquiry-companyName-error" : undefined} />
              {fieldError("companyName")}
            </label>
            <label>{normalized.fields.businessEmail.label}{normalized.fields.businessEmail.required ? " *" : ""}
              <input name="email" type="email" required={normalized.fields.businessEmail.required} placeholder={normalized.fields.businessEmail.placeholder} aria-describedby={errors.businessEmail ? "product-inquiry-businessEmail-error" : undefined} />
              {fieldError("businessEmail")}
            </label>
            <label>{normalized.fields.countryRegion.label}{normalized.fields.countryRegion.required ? " *" : ""}
              <input name="country" required={normalized.fields.countryRegion.required} placeholder={normalized.fields.countryRegion.placeholder} aria-describedby={errors.countryRegion ? "product-inquiry-countryRegion-error" : undefined} />
              {fieldError("countryRegion")}
            </label>
            <label className={styles.wide}>{normalized.fields.machineInterest.label}{normalized.fields.machineInterest.required ? " *" : ""}
              <select name="productInterest" required={normalized.fields.machineInterest.required} defaultValue="" aria-describedby={errors.machineInterest ? "product-inquiry-machineInterest-error" : undefined}>
                <option value="" disabled>{normalized.fields.machineInterest.placeholder}</option>
                {normalized.machineOptions.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
              {fieldError("machineInterest")}
            </label>
            <label className={styles.wide}>{normalized.fields.projectRequirements.label}{normalized.fields.projectRequirements.required ? " *" : ""}
              <textarea name="requirement" required={normalized.fields.projectRequirements.required} maxLength={10_000} placeholder={normalized.fields.projectRequirements.placeholder} aria-describedby={errors.projectRequirements ? "product-inquiry-projectRequirements-error" : undefined} />
              {fieldError("projectRequirements")}
            </label>
          </div>
          <div className={styles.honeypot} aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          <button type="submit" disabled={submitState === "sending"}>
            <span>{submitState === "sending" ? "SENDING..." : normalized.submitLabel}</span><ArrowRight aria-hidden />
          </button>
          <p className={styles.privacy}>{normalized.privacyText}</p>
          {message ? <p className={submitState === "success" ? styles.success : styles.errorMessage} role="status">{message}</p> : null}
        </form>
      </div>
    </section>
  );
}
