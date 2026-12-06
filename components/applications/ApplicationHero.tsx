import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { ApplicationPublicView } from "@/lib/applications/public-view";

import styles from "./applications.module.css";

export function ApplicationHero({ view }: { view: ApplicationPublicView }) {
  const { document } = view;
  const imageSrc = document.hero.mediaAssetId ? `/api/media/${document.hero.mediaAssetId}` : document.hero.src;
  const imageStyle: CSSProperties = {
    objectFit: document.hero.fit,
    objectPosition: `${document.hero.focalPoint.x}% ${document.hero.focalPoint.y}%`,
  };
  return (
    <header className={styles.hero}>
      <div className={styles.heroMedia}>
        <Image src={imageSrc} alt={document.hero.alt} fill priority sizes="100vw" style={imageStyle} />
      </div>
      <div className={styles.heroVeil} aria-hidden="true" />
      <div className={`${styles.container} ${styles.heroContent}`}>
        {document.eyebrow ? <p className={styles.eyebrow}>{document.eyebrow}</p> : null}
        <h1>{document.title}</h1>
        {document.subtitle ? <p className={styles.heroSubtitle}>{document.subtitle}</p> : null}
        <p className={styles.heroIntro}>{document.intro}</p>
        <div className={styles.actions}>
          <Link className={styles.primaryButton} href={document.cta.primary.href}>
            {document.cta.primary.label}<ArrowRight aria-hidden="true" size={18} />
          </Link>
          {document.cta.secondary ? (
            <Link className={styles.secondaryButton} href={document.cta.secondary.href}>
              {document.cta.secondary.label}<ArrowRight aria-hidden="true" size={18} />
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}
