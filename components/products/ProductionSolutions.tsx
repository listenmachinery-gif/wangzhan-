"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import styles from "@/components/products/ProductionSolutions.module.css";
import {
  normalizeProductionSolutionsContent,
  type ProductionSolutionAnnotation,
  type ProductionSolutionItem,
  type ProductionSolutionsContent,
} from "@/lib/production-solutions/config";

type SolutionsCssProperties = CSSProperties & Record<`--ps-${string}`, string | number>;
type AnnotationCssProperties = CSSProperties & Record<`--annotation-${string}`, string | number>;

function AnnotationLayer({
  annotations,
  density,
}: {
  annotations: ProductionSolutionAnnotation[];
  density: "standard" | "compact" | "high";
}) {
  const visible = annotations.filter((annotation) => annotation.enabled);
  return (
    <>
      <svg className={styles.connectorLayer} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {visible.map((annotation) => (
          <line
            key={annotation.id}
            x1={annotation.lineStartX}
            y1={annotation.lineStartY}
            x2={annotation.anchorX}
            y2={annotation.anchorY}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <div className={styles.annotationLayer} aria-label="Production process annotations">
        {visible.map((annotation, index) => {
          const annotationStyle: AnnotationCssProperties = {
            "--annotation-x": `${annotation.labelX}%`,
            "--annotation-y": `${annotation.labelY}%`,
            "--annotation-anchor-x": `${annotation.anchorX}%`,
            "--annotation-anchor-y": `${annotation.anchorY}%`,
          };
          return (
            <div key={annotation.id}>
              <div
                className={styles.annotation}
                style={annotationStyle}
                data-density={density}
                data-testid="production-solution-annotation"
              >
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <strong>{annotation.label}</strong>
              </div>
              <span className={styles.anchor} style={annotationStyle} aria-hidden="true" />
            </div>
          );
        })}
      </div>
    </>
  );
}

function SolutionPanel({
  solution,
  active,
  priority,
}: {
  solution: ProductionSolutionItem;
  active: boolean;
  priority: boolean;
}) {
  const visibleAnnotations = solution.annotations.filter((annotation) => annotation.enabled);
  const annotationDensity = visibleAnnotations.length >= 9
    ? "high"
    : visibleAnnotations.length >= 8
      ? "compact"
      : "standard";
  return (
    <article
      id={`production-solution-panel-${solution.id}`}
      role="tabpanel"
      aria-labelledby={`production-solution-tab-${solution.id}`}
      className={styles.panel}
      hidden={!active}
    >
      <div className={styles.imageStage}>
        <Image
          src={solution.image}
          alt={solution.imageAlt}
          fill
          priority={priority}
          sizes="(max-width: 767px) 100vw, (max-width: 1280px) 94vw, 1680px"
          className={styles.image}
        />
        <div className={styles.solutionBadge} data-placement="bottom-left">
          <span>{solution.number}</span>
          <h3>{solution.title}</h3>
        </div>
        <AnnotationLayer annotations={solution.annotations} density={annotationDensity} />
      </div>
      <div className={styles.solutionSummary}>
        <div>
          <p className={styles.solutionNumber}>{solution.number} / 06</p>
          <p>{solution.description}</p>
        </div>
        <p className={styles.processCount}>{String(visibleAnnotations.length).padStart(2, "0")} INTEGRATED PROCESSES</p>
      </div>
      <ol className={styles.mobileSteps} aria-label={`${solution.title} process steps`}>
        {visibleAnnotations.map((annotation, index) => (
          <li key={annotation.id} data-testid="production-solution-mobile-step">
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{annotation.label}</strong>
          </li>
        ))}
      </ol>
    </article>
  );
}

export function ProductionSolutions({ content }: { content: ProductionSolutionsContent }) {
  const normalized = useMemo(() => normalizeProductionSolutionsContent(content), [content]);
  const solutions = useMemo(
    () => normalized.solutions.filter((solution) => solution.enabled && solution.status === "published"),
    [normalized.solutions],
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const pointerStartX = useRef<number | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const safeActiveIndex = Math.min(activeIndex, Math.max(solutions.length - 1, 0));

  const showPrevious = useCallback(() => {
    setActiveIndex((current) => (current - 1 + solutions.length) % solutions.length);
  }, [solutions.length]);
  const showNext = useCallback(() => {
    setActiveIndex((current) => (current + 1) % solutions.length);
  }, [solutions.length]);

  useEffect(() => {
    if (activeIndex >= solutions.length && solutions.length) setActiveIndex(0);
  }, [activeIndex, solutions.length]);

  useEffect(() => {
    if (!normalized.autoplayEnabled || hovered || focused || solutions.length < 2) return;
    const timer = window.setInterval(showNext, normalized.autoplayInterval);
    return () => window.clearInterval(timer);
  }, [focused, hovered, normalized.autoplayEnabled, normalized.autoplayInterval, showNext, solutions.length]);

  if (!normalized.enabled || !solutions.length) return null;

  const appearance = normalized.appearance;
  const sectionStyle: SolutionsCssProperties = {
    backgroundColor: appearance.backgroundColor,
    "--ps-background": appearance.backgroundColor,
    "--ps-surface": appearance.surfaceColor,
    "--ps-text": appearance.textColor,
    "--ps-muted": appearance.mutedTextColor,
    "--ps-accent": appearance.accentColor,
    "--ps-annotation-bg": appearance.annotationBackgroundColor,
    "--ps-annotation-text": appearance.annotationTextColor,
    "--ps-border": appearance.borderColor,
    "--ps-max-width": `${appearance.maxWidth}px`,
    "--ps-padding-y": `${appearance.paddingY}px`,
    "--ps-radius": `${appearance.stageRadius}px`,
    "--ps-eyebrow-size": `${appearance.eyebrowSize}px`,
    "--ps-title-size": `${appearance.titleSize}px`,
    "--ps-title-weight": appearance.titleWeight,
    "--ps-subtitle-size": `${appearance.subtitleSize}px`,
    "--ps-description-size": `${appearance.descriptionSize}px`,
    "--ps-annotation-size": `${appearance.annotationSize}px`,
    "--ps-navigation-size": `${appearance.navigationSize}px`,
    "--ps-duration": `${appearance.animationDuration}ms`,
  };

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    const direction = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!direction) return;
    event.preventDefault();
    const nextIndex = (safeActiveIndex + direction + solutions.length) % solutions.length;
    setActiveIndex(nextIndex);
    if (event.target instanceof HTMLElement && event.target.getAttribute("role") === "tab") {
      tabRefs.current[nextIndex]?.focus();
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    pointerStartX.current = event.clientX;
  }

  function handlePointerUp(event: PointerEvent<HTMLElement>) {
    if (pointerStartX.current === null) return;
    const distance = event.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(distance) < 56) return;
    if (distance < 0) showNext();
    else showPrevious();
  }

  function handleBlur(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
  }

  return (
    <section
      id="production-solutions"
      className={styles.section}
      style={sectionStyle}
      data-testid="production-solutions"
      data-animation={normalized.animationEnabled ? "enabled" : "disabled"}
      aria-labelledby="production-solutions-title"
      aria-roledescription="carousel"
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={handleBlur}
    >
      <div className={styles.inner}>
        <header className={styles.header}>
          <div className={styles.headerMain}>
            <p className={styles.eyebrow}><span aria-hidden="true" />{normalized.eyebrow}</p>
            <h2 id="production-solutions-title">{normalized.title}</h2>
          </div>
          <div className={styles.headerSupporting}>
            <p className={styles.subtitle}>{normalized.subtitle}</p>
            <p className={styles.description}>{normalized.description}</p>
          </div>
        </header>

        <div className={styles.carousel}>
          <div className={styles.panels} aria-live="polite">
            {solutions.map((solution, index) => (
              <SolutionPanel
                key={solution.id}
                solution={solution}
                active={index === safeActiveIndex}
                priority={index === 0}
              />
            ))}
          </div>
          <button type="button" className={`${styles.arrow} ${styles.previous}`} onClick={showPrevious} aria-label="Previous production solution">
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" className={`${styles.arrow} ${styles.next}`} onClick={showNext} aria-label="Next production solution">
            <ChevronRight aria-hidden="true" />
          </button>
        </div>

        <div className={styles.navigation} role="tablist" aria-label="Production solutions">
          {solutions.map((solution, index) => (
            <button
              key={solution.id}
              ref={(element) => { tabRefs.current[index] = element; }}
              id={`production-solution-tab-${solution.id}`}
              type="button"
              role="tab"
              aria-label={`${solution.number} ${solution.navLabel}`}
              aria-selected={index === safeActiveIndex}
              aria-controls={`production-solution-panel-${solution.id}`}
              tabIndex={index === safeActiveIndex ? 0 : -1}
              onClick={() => setActiveIndex(index)}
            >
              <span>{solution.number}</span>
              <strong>{solution.navLabel}</strong>
            </button>
          ))}
        </div>

        <footer className={styles.footer}>
          <p>ENGINEERED AS ONE COMPLETE SYSTEM</p>
          <Link href={normalized.ctaHref} aria-label={normalized.ctaLabel}>
            {normalized.ctaLabel}<ArrowUpRight size={21} strokeWidth={1.8} aria-hidden="true" />
          </Link>
        </footer>
      </div>
    </section>
  );
}
