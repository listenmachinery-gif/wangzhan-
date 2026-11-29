import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import styles from "@/components/products/FeaturedMachines.module.css";
import {
  normalizeFeaturedMachinesContent,
  resolveFeaturedMachines,
  type FeaturedMachineProductSource,
  type FeaturedMachinesContent,
  type ResolvedFeaturedMachine,
} from "@/lib/featured-machines/config";

type FeaturedMachinesProps = {
  content: FeaturedMachinesContent;
  products: FeaturedMachineProductSource[];
};

type FeaturedCssProperties = CSSProperties & Record<`--fm-${string}`, string | number>;
type MachineCssProperties = CSSProperties & Record<`--machine-${string}`, string | number>;

function fontStack(fontFamily: FeaturedMachinesContent["appearance"]["fontFamily"]) {
  if (fontFamily === "arial") return "Arial, Helvetica, sans-serif";
  if (fontFamily === "serif") return "Georgia, 'Times New Roman', serif";
  return "var(--font-geist-sans), Arial, Helvetica, sans-serif";
}

function MachineCard({
  machine,
  animationEnabled,
  priority = false,
}: {
  machine: ResolvedFeaturedMachine;
  animationEnabled: boolean;
  priority?: boolean;
}) {
  const mobileImage = machine.mobileImage || machine.image;
  const cardStyle: MachineCssProperties = {
    "--machine-desktop-scale": machine.desktopScale,
    "--machine-desktop-x": `${machine.desktopX}px`,
    "--machine-desktop-y": `${machine.desktopY}px`,
    "--machine-mobile-scale": machine.mobileScale,
    "--machine-mobile-x": `${machine.mobileX}px`,
    "--machine-mobile-y": `${machine.mobileY}px`,
    "--machine-card-background": machine.cardBackgroundColor,
    ...(machine.cardBackground
      ? { backgroundImage: `url(${JSON.stringify(machine.cardBackground)})` }
      : {}),
  };

  return (
    <Link
      href={machine.href}
      aria-label={`${machine.buttonLabel}: ${machine.name}`}
      className={`${styles.card} ${machine.placement === "primary" ? styles.primaryCard : styles.secondaryCard} ${animationEnabled && machine.animationEnabled ? styles.reveal : ""}`}
      data-testid="featured-machine-card"
      data-placement={machine.placement}
      style={cardStyle}
    >
      <span className={styles.number} aria-hidden="true">
        {machine.number}
        <span />
      </span>
      <div className={styles.copy}>
        <p className={styles.technicalLabel}>{machine.technicalLabel}</p>
        <h3>{machine.name}</h3>
        <p className={styles.description}>{machine.description}</p>
        <span className={styles.action} aria-hidden="true">
          {machine.buttonLabel}<span>↗</span>
        </span>
      </div>
      <picture className={styles.machineVisual}>
        {machine.mobileImage ? <source media="(max-width: 639px)" srcSet={mobileImage} /> : null}
        <Image
          src={machine.image}
          alt={machine.imageAlt}
          fill
          sizes={machine.placement === "primary" ? "(max-width: 639px) 92vw, (max-width: 1023px) 88vw, 52vw" : "(max-width: 639px) 92vw, (max-width: 1023px) 43vw, 38vw"}
          className={styles.machineImage}
          priority={priority}
          unoptimized
        />
      </picture>
      <span className={styles.cornerArrow} aria-hidden="true">↗</span>
    </Link>
  );
}

export function FeaturedMachines({ content, products }: FeaturedMachinesProps) {
  if (!content.enabled) return null;
  const normalized = normalizeFeaturedMachinesContent(content);
  const machines = resolveFeaturedMachines(normalized, products);
  if (!machines.length) return null;

  const { appearance } = normalized;
  const secondaryPercent = 100 - appearance.primaryColumnPercent;
  const sectionStyle: FeaturedCssProperties = {
    backgroundColor: appearance.backgroundColor,
    ...(normalized.backgroundImage
      ? { backgroundImage: `url(${JSON.stringify(normalized.backgroundImage)})` }
      : appearance.gradientEnabled
        ? { backgroundImage: `linear-gradient(${appearance.gradientAngle}deg, ${appearance.gradientFrom}, ${appearance.gradientTo})` }
        : {}),
    "--fm-max-width": `${appearance.maxWidth}px`,
    "--fm-padding-y": `${appearance.paddingY}px`,
    "--fm-gap": `${appearance.cardGap}px`,
    "--fm-primary-ratio": `${appearance.primaryColumnPercent}fr`,
    "--fm-secondary-ratio": `${secondaryPercent}fr`,
    "--fm-primary-height": `${appearance.primaryCardHeight}px`,
    "--fm-secondary-height": `${appearance.secondaryCardHeight}px`,
    "--fm-card-background": appearance.cardBackgroundColor,
    "--fm-card-radius": `${appearance.cardRadius}px`,
    "--fm-font-family": fontStack(appearance.fontFamily),
    "--fm-eyebrow-size": `${appearance.eyebrowSize}px`,
    "--fm-eyebrow-weight": appearance.eyebrowWeight,
    "--fm-title-size": `${appearance.titleSize}px`,
    "--fm-title-weight": appearance.titleWeight,
    "--fm-subtitle-size": `${appearance.subtitleSize}px`,
    "--fm-subtitle-color": appearance.subtitleColor,
    "--fm-subtitle-weight": appearance.subtitleWeight,
    "--fm-product-title-size": `${appearance.productTitleSize}px`,
    "--fm-product-title-color": appearance.productTitleColor,
    "--fm-product-title-weight": appearance.productTitleWeight,
    "--fm-secondary-title-size": `${appearance.secondaryProductTitleSize}px`,
    "--fm-technical-size": `${appearance.technicalLabelSize}px`,
    "--fm-technical-color": appearance.technicalLabelColor,
    "--fm-technical-weight": appearance.technicalLabelWeight,
    "--fm-description-size": `${appearance.descriptionSize}px`,
    "--fm-description-color": appearance.descriptionColor,
    "--fm-description-weight": appearance.descriptionWeight,
    "--fm-text": appearance.textColor,
    "--fm-muted": appearance.mutedTextColor,
    "--fm-accent": appearance.accentColor,
    "--fm-duration": `${appearance.animationDuration}ms`,
  };
  const primary = machines.find((machine) => machine.placement === "primary") ?? machines[0];
  const secondary = machines.filter((machine) => machine.id !== primary.id);

  return (
    <section
      className={styles.section}
      style={sectionStyle}
      data-testid="featured-machines"
      data-button-style={appearance.buttonStyle}
      data-has-background-image={normalized.backgroundImage ? "true" : "false"}
      aria-labelledby="featured-machines-title"
    >
      <div className={styles.inner}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}><span aria-hidden="true" />{normalized.eyebrow}</p>
            <h2 id="featured-machines-title">{normalized.title}</h2>
            <p className={styles.subtitle}>{normalized.subtitle}</p>
          </div>
          <Link className={styles.topLink} href={normalized.topLinkHref}>
            {normalized.topLinkLabel}<span aria-hidden="true">↗</span>
          </Link>
        </header>

        <div className={styles.grid}>
          <MachineCard machine={primary} animationEnabled={normalized.animationEnabled} priority />
          {secondary.length ? (
            <div className={styles.secondaryStack}>
              {secondary.map((machine) => (
                <MachineCard key={machine.id} machine={machine} animationEnabled={normalized.animationEnabled} />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
