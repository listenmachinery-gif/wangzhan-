import Image from "next/image";
import type { CSSProperties } from "react";

import type { CategoryCoreComponentShowcaseContent } from "@/lib/category-page/types";
import type { PageNode } from "@/lib/page-builder/schema";

type CoreComponentStyle = CSSProperties & {
  "--core-background": string;
  "--core-title": string;
  "--core-accent": string;
};

export function CoreComponentShowcase({
  node,
  content,
}: {
  node: PageNode;
  content: CategoryCoreComponentShowcaseContent;
}) {
  const style: CoreComponentStyle = {
    "--core-background": content.backgroundColor,
    "--core-title": content.titleColor,
    "--core-accent": content.accentColor,
  };

  return (
    <section
      id={content.anchorId}
      data-page-node={node.id}
      data-core-component-showcase
      className="categoryPageSection categoryCoreComponents"
      style={style}
      aria-labelledby={`${node.id}-title`}
    >
      <div className="categoryCoreComponentsInner">
        <div className="categoryCoreComponentsBody">
          <div className="categoryCoreComponentsCopy">
            <p className="categoryPageEyebrow categoryCoreComponentsEyebrow">{content.eyebrow}</p>
            <h2
              id={`${node.id}-title`}
              className="categoryPageHeading categoryCoreComponentsTitle"
              aria-label={`${content.titleLineOne} ${content.titleLineTwo}`}
            >
              <span>{content.titleLineOne}</span>
              <span>{content.titleLineTwo}</span>
            </h2>
            <p className="categoryCoreComponentsSubtitle">{content.subtitle}</p>
            <div className="categoryCoreComponentsDivider" aria-hidden="true" />
            <p className="categoryPageDescription categoryCoreComponentsDescription">{content.description}</p>
          </div>

          <div className="categoryCoreComponentsVisual">
            {content.image ? (
              <Image
                src={content.image}
                alt={content.imageAlt}
                fill
                priority={false}
                sizes="(min-width: 1024px) 63vw, 100vw"
                className="categoryCoreComponentsImage"
              />
            ) : (
              <p className="categoryCoreComponentsImagePlaceholder">Core component image</p>
            )}
          </div>
        </div>

        <ul className="categoryCoreComponentsPoints" aria-label={content.titleLineTwo.includes("Press Brake") ? "Press brake tooling selection" : "Shearing blade characteristics"}>
          {content.points.map((point) => (
            <li key={point.id} data-core-component-point>
              <strong>{point.title}</strong>
              <span>{point.description}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
