import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import type { ZysContent, ZysSection } from "@/lib/product-detail/zys-schema";

export type GalleryImage = { image: string; alt: string; title: string; description?: string; id?: string; width?: number; height?: number; alternate?: { image: string; alt: string; width?: number; height?: number } };
export type Gallery = { images: GalleryImage[]; index: number; type?: "sample" | "machine" };

export function ZysHeading({ copy, index, children, intro = true }: {
  copy: ZysContent["copy"][ZysSection];
  index: string;
  intro?: boolean;
  children?: ReactNode;
}) {
  return <div className="pairTitle"><div><div className="tag">{index}<i />{copy.eyebrow}</div><h2>{copy.title}</h2></div>
    {intro && copy.description && <p>{copy.description}</p>}{children}
  </div>;
}

export function Pick() {
  return <svg viewBox="0 0 20 20" aria-hidden="true" className="pick"><circle cx="10" cy="10" r="9" /><path d="M5.7 10.2l2.8 2.7 5.7-6" /></svg>;
}

export function ZysImage({ image, alt, width, height, eager = false, className }: { image: string; alt: string; width?: number; height?: number; eager?: boolean; className?: string }) {
  // The supplied WebPs and CMS media URLs already point to delivery-ready assets.
  // eslint-disable-next-line @next/next/no-img-element
  return image ? <img src={image} alt={alt} width={width} height={height} className={className} loading={eager ? "eager" : "lazy"} decoding="async" fetchPriority={eager ? "high" : undefined} /> : null;
}

export function ZysDisclosure({ title, children, open, id }: { title: string; children: ReactNode; open?: boolean; id?: string }) {
  return <details id={id} open={open}><summary>{title}<Plus className="icon" aria-hidden="true" /></summary>{children}</details>;
}

export function ZysGallery({ gallery, setGallery, onSample, onMachine }: {
  gallery: Gallery | null;
  setGallery(value: Gallery | null): void;
  onSample(image: GalleryImage): void;
  onMachine(index: number): void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [alternate, setAlternate] = useState(false);
  const isOpen = gallery !== null;
  useEffect(() => {
    const element = dialog.current;
    if (isOpen && element && !element.open) element.showModal();
    if (!isOpen && element?.open) element.close();
    if (!isOpen) setAlternate(false);
  }, [isOpen]);
  const item = gallery?.images[gallery.index];
  const shift = (offset: number) => {
    if (!gallery) return;
    const index = (gallery.index + offset + gallery.images.length) % gallery.images.length;
    if (gallery.type === "machine") onMachine(index);
    setAlternate(false);
    setGallery({ ...gallery, index });
  };
  return <dialog ref={dialog} aria-label="Image gallery" onClose={() => setGallery(null)} onClick={(e) => {
    if (e.target === e.currentTarget) setGallery(null);
  }} onKeyDown={(e) => {
    if (gallery && e.key === "ArrowLeft") shift(-1);
    if (gallery && e.key === "ArrowRight") shift(1);
  }}>
    <button className="circle close" type="button" aria-label="Close gallery" onClick={() => setGallery(null)}><X className="icon" /></button>
    {item && gallery && <>
      <div className="photo"><ZysImage {...(alternate && item.alternate ? item.alternate : item)} /></div>
      <div className="viewerInfo"><div><strong>{item.title}</strong>{item.description && <p>{item.description}</p>}</div>
        {gallery.type === "sample" && <button type="button" className="btn dark" onClick={() => onSample(item)}>Select for test cut <ArrowRight className="icon" /></button>}
        {item.alternate && <button type="button" className="btn dark" onClick={() => setAlternate(!alternate)}>Other angle <ArrowRight className="icon" /></button>}
        {gallery.type === "machine" && <button type="button" className="btn dark" onClick={() => shift(1)}>Other angle <ArrowRight className="icon" /></button>}
      </div>
      {gallery.images.length > 1 && <div className="viewerBar">
        <button type="button" className="circle previous" aria-label="Previous image" onClick={() => shift(-1)}><ArrowLeft className="icon" /></button>
        <span aria-live="polite">{gallery.index + 1} / {gallery.images.length}</span>
        <button type="button" className="circle next" aria-label="Next image" onClick={() => shift(1)}><ArrowRight className="icon" /></button>
      </div>}
    </>}
  </dialog>;
}
