"use client";

import Link from "next/link";

export default function NewsError({ reset }: { reset(): void }) {
  return <main className="mx-auto max-w-7xl px-5 py-20">
    <h1 className="text-3xl font-bold">News is temporarily unavailable</h1>
    <p className="mt-3 text-[#595E66]">Please try again in a moment.</p>
    <div className="mt-6 flex gap-4">
      <button type="button" onClick={reset} className="rounded bg-[#80C900] px-4 py-2 font-semibold text-[#263000]">Try Again</button>
      <Link href="/contact" className="rounded border px-4 py-2">Contact Us</Link>
    </div>
  </main>;
}
