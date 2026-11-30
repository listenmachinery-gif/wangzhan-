import { Check, Headset, Layers, Settings, ShieldCheck, type LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";

import styles from "@/components/products/EngineeringSupport.module.css";
import {
  normalizeEngineeringSupportContent,
  type EngineeringSupportContent,
} from "@/lib/engineering-support/config";

const icons: Record<EngineeringSupportContent["services"][number]["icon"], LucideIcon> = {
  "shield-check": ShieldCheck,
  layers: Layers,
  headset: Headset,
  settings: Settings,
};

export function EngineeringSupport({ content }: { content: EngineeringSupportContent }) {
  const normalized = normalizeEngineeringSupportContent(content);
  const services = normalized.services.filter((service) => service.enabled);
  if (!normalized.enabled || services.length === 0) return null;

  const appearance = normalized.appearance;
  const variables = {
    "--es-background": appearance.backgroundColor,
    "--es-text": appearance.textColor,
    "--es-muted": appearance.mutedTextColor,
    "--es-accent": appearance.accentColor,
    "--es-divider": appearance.dividerColor,
    "--es-wave": appearance.waveColor,
    "--es-max-width": `${appearance.maxWidth}px`,
    "--es-padding-y": `${appearance.paddingY}px`,
    "--es-eyebrow-size": `${appearance.eyebrowSize}px`,
    "--es-title-size": `${appearance.titleSize}px`,
    "--es-subtitle-size": `${appearance.subtitleSize}px`,
    "--es-service-title-size": `${appearance.serviceTitleSize}px`,
    "--es-body-size": `${appearance.bodySize}px`,
    "--es-icon-size": `${appearance.iconSize}px`,
  } as CSSProperties;

  return (
    <section className={styles.section} style={variables} data-testid="engineering-support">
      <div className={styles.inner}>
        <header className={styles.header}>
          <div className={styles.eyebrow}>
            <span aria-hidden />
            <p>{normalized.sectionNumber} {normalized.eyebrow}</p>
            <span aria-hidden />
          </div>
          <h2>{normalized.heading}</h2>
          <p className={styles.subtitle}>{normalized.subtitle}</p>
        </header>

        <div className={styles.services} style={{ "--es-columns": services.length } as CSSProperties}>
          {services.map((service) => {
            const Icon = icons[service.icon];
            return (
              <article className={styles.service} key={service.id}>
                <Icon className={styles.icon} strokeWidth={1.7} aria-hidden />
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <ul>
                  {service.bullets.map((bullet) => (
                    <li key={bullet}><Check aria-hidden /> <span>{bullet}</span></li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
