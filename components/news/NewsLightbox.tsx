"use client";

import { useRef } from "react";

export function NewsLightbox({ src, alt }: { src: string; alt: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" className="mt-2 text-sm font-semibold text-[#426600] underline" onClick={() => dialog.current?.showModal()}>Enlarge image</button>
    <dialog ref={dialog} className="max-h-[90dvh] max-w-[92vw] rounded bg-white p-3 backdrop:bg-black/80" aria-label={alt}>
      <form method="dialog" className="mb-2 text-right"><button className="rounded border px-3 py-1 text-sm">Close image</button></form>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="max-h-[75dvh] max-w-full object-contain" />
    </dialog>
  </>;
}
