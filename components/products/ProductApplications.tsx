import Image from "next/image";
import Link from "next/link";
import type { ComponentType, CSSProperties } from "react";
import {
  ArrowUpRight,
  Box,
  Cog,
  Cylinder,
  Layers3,
  Recycle,
  Wind,
} from "lucide-react";

import styles from "@/components/products/ProductApplications.module.css";
import {
  normalizeProductApplicationsContent,
  type ProductApplicationCard,
  type ProductApplicationsContent,
} from "@/lib/product-applications/config";

type ApplicationsCssProperties = CSSProperties & Record<`--pa-${string}`, string | number>;
type CardCssProperties = CSSProperties & Record<`--card-${string}`, string | number>;

const iconByKey: Record<ProductApplicationCard["icon"], ComponentType<{ size?: number; strokeWidth?: number }>> = {
  layers: Layers3,
  cabinet: Box,
  cylinder: Cylinder,
  airflow: Wind,
  forming: Cog,
  recycle: Recycle,
};

function ApplicationCard({ card, priority }: { card: ProductApplicationCard; priority: boolean }) {
  const Icon = iconByKey[card.icon];
  const cardStyle: CardCssProperties = {
    "--card-focal-x": `${card.focalX}%`,
    "--card-focal-y": `${card.focalY}%`,
    "--card-image-scale": card.imageScale,
  };

  return (
    <Link
      href={card.href}
      className={styles.card}
      style={cardStyle}
      data-testid="application-card"
      aria-label={`Explore ${card.title}`}
    >
      <div className={styles.visual}>
        <Image
          src={card.image}
          alt={card.imageAlt}
          fill
          priority={priority}
          sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 31vw"
          className={styles.image}
        />
      </div>
      <div className={styles.cardFooter}>
        <span className={styles.icon} aria-hidden="true"><Icon size={35} strokeWidth={1.8} /></span>
        <span className={styles.divider} aria-hidden="true" />
        <span className={styles.cardCopy}>
          <h3>{card.title}</h3>
          <span>{card.description}</span>
        </span>
        <span className={styles.arrow} aria-hidden="true"><ArrowUpRight size={22} strokeWidth={1.8} /></span>
      </div>
    </Link>
  );
}

export function ProductApplications({ content }: { content: ProductApplicationsContent }) {
  if (!content.enabled) return null;
  const normalized = normalizeProductApplicationsContent(content);
  const cards = normalized.cards.filter((card) => card.enabled && card.status === "published");
  if (!cards.length) return null;

  const { appearance } = normalized;
  const sectionStyle: ApplicationsCssProperties = {
    backgroundColor: appearance.backgroundColor,
    ...(normalized.backgroundImage ? { backgroundImage: `url(${JSON.stringify(normalized.backgroundImage)})` } : {}),
    "--pa-max-width": `${appearance.maxWidth}px`,
    "--pa-padding-y": `${appearance.paddingY}px`,
    "--pa-gap": `${appearance.cardGap}px`,
    "--pa-columns": appearance.desktopColumns,
    "--pa-tablet-columns": appearance.tabletColumns,
    "--pa-image-ratio": appearance.imageAspectRatio,
    "--pa-radius": `${appearance.cardRadius}px`,
    "--pa-surface": appearance.surfaceColor,
    "--pa-overlay": appearance.cardOverlayColor,
    "--pa-text": appearance.textColor,
    "--pa-muted": appearance.mutedTextColor,
    "--pa-border": appearance.borderColor,
    "--pa-accent": appearance.accentColor,
    "--pa-eyebrow-size": `${appearance.eyebrowSize}px`,
    "--pa-title-size": `${appearance.titleSize}px`,
    "--pa-title-weight": appearance.titleWeight,
    "--pa-subtitle-size": `${appearance.subtitleSize}px`,
    "--pa-card-title-size": `${appearance.cardTitleSize}px`,
    "--pa-card-description-size": `${appearance.cardDescriptionSize}px`,
    "--pa-hover-scale": appearance.hoverScale,
    "--pa-duration": `${appearance.animationDuration}ms`,
  };

  return (
    <section
      id="applications"
      className={styles.section}
      style={sectionStyle}
      data-testid="product-applications"
      data-animation={normalized.animationEnabled ? "enabled" : "disabled"}
      aria-labelledby="product-applications-title"
    >
      <div className={styles.inner}>
        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <p className={styles.eyebrow}><span aria-hidden="true" />{normalized.eyebrow}</p>
            <h2 id="product-applications-title">{normalized.title}</h2>
            <p className={styles.description}>{normalized.description}</p>
          </div>
          {normalized.countLabel ? <p className={styles.count}>{normalized.countLabel}</p> : null}
        </header>

        <div className={styles.grid}>
          {cards.map((card, index) => (
            <ApplicationCard key={card.id} card={card} priority={index === 0} />
          ))}
        </div>

        {normalized.footerEnabled ? (
          <footer className={styles.cta}>
            <div>
              <p>{normalized.footerEyebrow}</p>
              <h3>{normalized.footerTitle}</h3>
            </div>
            <Link href={normalized.footerLinkHref} aria-label={`${normalized.footerTitle} ${normalized.footerLinkLabel}`}>
              {normalized.footerLinkLabel}<ArrowUpRight size={22} strokeWidth={1.8} aria-hidden="true" />
            </Link>
          </footer>
        ) : null}
      </div>
    </section>
  );
}
