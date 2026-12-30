import Image from "next/image";
import { Maximize, Plus } from "lucide-react";
import type { W12Content, W12Support } from "@/lib/product-detail/w12";

export function W12Supports({
  heading,
  items,
}: {
  heading: W12Content["supports"];
  items: W12Support[];
}) {
  if (!items.length) return null;
  return (
    <section id="plate-supports" className="support-area">
      <div className="wrap zone">
        <div className="head">
          <div>
            <p className="tag">
              <b>04</b>
              <i />
              Plate handling
            </p>
            <h2>{heading.title}</h2>
          </div>
          <p>{heading.intro}</p>
        </div>
        <div className="support-grid">
          {items.map((item, index) => (
            <article key={item.id} data-ref={item.id}>
              <button
                type="button"
                data-set="support"
                data-no={index}
                className="enlarge"
                aria-label={"Enlarge " + item.title}
              >
                <Image
                  unoptimized
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                />
                <span className="circle">
                  <Maximize size={18} aria-hidden />
                </span>
              </button>
              <div className="support-description">
                <h3>{item.title}</h3>
                <p>{item.caption}</p>
              </div>
              <details>
                <summary>
                  <span>View details</span>
                  <span>Hide details</span>
                  <Plus className="ico plus" size={18} aria-hidden />
                </summary>
                <p>{item.body}</p>
                <label>
                  <input
                    type="checkbox"
                    data-support-id={item.id}
                    name="support"
                    form="request"
                    value={item.title}
                  />{" "}
                  Include in inquiry
                </label>
              </details>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
