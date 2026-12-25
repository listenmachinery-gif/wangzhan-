"use client";

import { useState, type FormEvent } from "react";
import { useInquiryTracking } from "@/components/analytics/useInquiryTracking";

const fieldClass =
  "w-full rounded border border-zinc-300 bg-white px-3 py-2 text-base font-normal text-[#30353c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#426600]";

export function ArticleInquiryForm({ sourcePage, preview }: { sourcePage: string; preview: boolean }) {
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const { trackStart, trackSuccessfulSubmit } = useInquiryTracking("news-article-inquiry");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (preview || sending) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    setSending(true);
    setMessage("");
    setFailed(false);
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(data), sourcePage }),
      });
      const result = (await response.json()) as { message?: string };
      if (!response.ok) {
        setFailed(true);
        setMessage(result.message || "Your inquiry could not be sent. Please try again shortly.");
        return;
      }

      form.reset();
      setMessage(result.message || "Thank you. Your inquiry has been received.");
      trackSuccessfulSubmit(String(data.get("website") ?? ""));
    } catch {
      setFailed(true);
      setMessage("Your inquiry could not be sent. Please try again shortly.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div id="article-inquiry" className="scroll-mt-28 rounded-lg border border-zinc-200 border-t-4 border-t-[#80C900] bg-[#F7F8FA] p-4 xl:sticky xl:top-28 xl:max-h-[calc(100dvh-8rem)] xl:overflow-y-auto">
      <h2 id="article-inquiry-heading" className="text-lg font-bold">Request a Quote</h2>
      <form className="mt-4" aria-labelledby="article-inquiry-heading" onSubmit={submit} onFocusCapture={preview ? undefined : trackStart}>
        <fieldset className="grid min-w-0 gap-3" disabled={preview || sending}>
          <label className="grid gap-1 text-sm font-semibold">
            Name
            <input name="name" autoComplete="name" required maxLength={160} className={fieldClass} />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Email
            <input name="email" type="email" autoComplete="email" required maxLength={254} className={fieldClass} />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            WhatsApp / Phone (optional)
            <input name="whatsapp" type="tel" autoComplete="tel" maxLength={80} className={fieldClass} />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Project requirements
            <textarea name="requirement" rows={3} required maxLength={3000} className={`${fieldClass} resize-y`} />
          </label>
          <div className="sr-only" aria-hidden="true">
            <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>
          <button type="submit" className="min-h-11 rounded bg-[#80C900] px-3 py-2 text-sm font-semibold text-[#202900] hover:bg-[#73b500] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#426600] disabled:opacity-60">
            {sending ? "Sending…" : "Send Inquiry"}
          </button>
        </fieldset>
        <p role="status" className={`text-sm ${preview || message ? "mt-3" : ""} ${failed ? "text-red-800" : "text-[#426600]"}`}>
          {preview ? "Inquiry submission is disabled in preview." : message}
        </p>
      </form>
    </div>
  );
}
