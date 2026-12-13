"use client";

import { Check, ChevronDown, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import {
  matchShearingMachines,
  SHEARING_SELECTOR_DATA,
  type ShearingSelectorCandidate,
  type ShearingSelectorMatch,
  type ShearingSelectorValidationErrors,
  validateShearingSelectorInput,
} from "@/lib/category-page/shearing-selector";
import type { CategoryShearingSelectorContent } from "@/lib/category-page/types";

function formatMeasurement(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);
}

function quoteHref(base: string, candidate: ShearingSelectorCandidate, thickness: string, cuttingLength: string) {
  const query = new URLSearchParams({
    category: "shearing-machines",
    product: candidate.machineTypeName,
    model: candidate.modelCode,
    material: candidate.material.name,
    thickness,
    workingLength: cuttingLength,
  });
  return `${base}${base.includes("?") ? "&" : "?"}${query.toString()}`;
}

function ResultCard({
  candidate,
  badge,
  primary,
  sameCapacity,
  content,
}: {
  candidate: ShearingSelectorCandidate;
  badge: string;
  primary: boolean;
  sameCapacity: boolean;
  content: CategoryShearingSelectorContent;
}) {
  return (
    <article className={`categorySelectorResultCard ${primary ? "categorySelectorResultCardPrimary" : ""}`}>
      <div className={`categorySelectorResultBadge ${primary ? "categorySelectorResultBadgePrimary" : ""}`}>{badge}</div>
      <h3>{candidate.machineTypeName}</h3>
      <p className="categorySelectorResultModel"><span>{content.modelLabel}</span> {candidate.modelCode}</p>
      <div className="categorySelectorResultSpecs">
        <span><i aria-hidden="true" />{candidate.material.name} · {candidate.material.tensileStrengthMpa} MPa</span>
        <span><i aria-hidden="true" />{content.maxThicknessLabel} <strong>{formatMeasurement(candidate.maxThicknessMm)} mm</strong></span>
        <span><i aria-hidden="true" />{content.maxWidthLabel} <strong>{formatMeasurement(candidate.maxWidthMm)} mm</strong></span>
      </div>
      {sameCapacity ? <p className="categorySelectorSameCapacity">{content.sameCapacityLabel}</p> : null}
    </article>
  );
}

export function ShearingMachineSelector({ content }: { content: CategoryShearingSelectorContent }) {
  const [materialId, setMaterialId] = useState("stainless-steel");
  const [thickness, setThickness] = useState("3");
  const [cuttingLength, setCuttingLength] = useState("2500");
  const [errors, setErrors] = useState<ShearingSelectorValidationErrors>({});
  const [match, setMatch] = useState<ShearingSelectorMatch | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!dialogOpen) return;
    previousFocus.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDialogOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus.current?.focus();
    };
  }, [dialogOpen]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateShearingSelectorInput({ materialId, thickness, cuttingLength });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setMatch(matchShearingMachines({
      materialId,
      requiredThicknessMm: Number(thickness),
      requiredCuttingLengthMm: Number(cuttingLength),
    }));
    setDialogOpen(true);
  }

  function reset() {
    setMaterialId("");
    setThickness("");
    setCuttingLength("");
    setErrors({});
    setMatch(null);
    setDialogOpen(false);
  }

  const recommended = match?.recommended ?? null;
  const quote = recommended ? quoteHref(content.quoteHref, recommended, thickness, cuttingLength) : content.noMatchCtaHref;

  return (
    <>
      <div className="categorySelectorPanel">
        <form className="categorySelectorForm" onSubmit={submit} noValidate>
          <header>
            <h3>{content.formTitle}</h3>
            <p>{content.formDescription}</p>
          </header>
          <div className="categorySelectorFields">
            <label>
              <span>{content.materialLabel}</span>
              <span className="categorySelectorSelectWrap">
                <select
                  aria-label={content.materialLabel}
                  value={materialId}
                  aria-invalid={Boolean(errors.material)}
                  aria-describedby={errors.material ? "selector-material-error" : undefined}
                  onChange={(event) => {
                    setMaterialId(event.target.value);
                    setErrors((current) => ({ ...current, material: undefined }));
                  }}
                >
                  <option value="">{content.materialPlaceholder}</option>
                  {SHEARING_SELECTOR_DATA.materials.map((material) => (
                    <option key={material.id} value={material.id}>{material.name} | Tensile Strength: {material.tensileStrengthMpa} MPa</option>
                  ))}
                </select>
                <ChevronDown size={18} aria-hidden="true" />
              </span>
              {errors.material ? <small id="selector-material-error" role="alert">{errors.material}</small> : null}
            </label>

            <label>
              <span>{content.thicknessLabel}</span>
              <span className="categorySelectorNumberWrap">
                <input
                  aria-label={content.thicknessLabel}
                  type="number"
                  min="0"
                  max="60"
                  step="any"
                  inputMode="decimal"
                  placeholder={content.thicknessPlaceholder}
                  value={thickness}
                  aria-invalid={Boolean(errors.thickness)}
                  aria-describedby={errors.thickness ? "selector-thickness-error" : undefined}
                  onChange={(event) => {
                    setThickness(event.target.value);
                    setErrors((current) => ({ ...current, thickness: undefined }));
                  }}
                />
                <b>mm</b>
              </span>
              {errors.thickness ? <small id="selector-thickness-error" role="alert">{errors.thickness}</small> : null}
            </label>

            <label>
              <span>{content.lengthLabel}</span>
              <span className="categorySelectorNumberWrap">
                <input
                  aria-label={content.lengthLabel}
                  type="number"
                  min="0"
                  max="6000"
                  step="any"
                  inputMode="decimal"
                  placeholder={content.lengthPlaceholder}
                  value={cuttingLength}
                  aria-invalid={Boolean(errors.cuttingLength)}
                  aria-describedby={errors.cuttingLength ? "selector-length-error" : undefined}
                  onChange={(event) => {
                    setCuttingLength(event.target.value);
                    setErrors((current) => ({ ...current, cuttingLength: undefined }));
                  }}
                />
                <b>mm</b>
              </span>
              {errors.cuttingLength ? <small id="selector-length-error" role="alert">{errors.cuttingLength}</small> : null}
            </label>
          </div>
          <button type="submit" className="categorySelectorSubmit">{content.submitLabel}</button>
          <button type="button" className="categorySelectorReset" onClick={reset}>{content.resetLabel}</button>
        </form>

        <aside className="categorySelectorSteps" aria-label="How to use the machine selector">
          <span className="categorySelectorStepsAccent" aria-hidden="true" />
          {content.steps.map((step) => (
            <article key={step.id}>
              <span>{step.number}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </article>
          ))}
        </aside>
      </div>

      <aside
        className="categorySelectorStaticGuide"
        aria-label="Preliminary shearing machine selection guide"
      >
        <div className="categorySelectorStaticGuideHeading">
          <span aria-hidden="true" />
          <div>
            <p>SELECTION FACTORS</p>
            <h3>Preliminary Shearing Machine Selection Guide</h3>
          </div>
        </div>
        <p className="categorySelectorStaticGuideIntro">
          A dependable machine selection starts with the actual material and production requirement. Review these factors before confirming a model with an engineer.
        </p>
        <ol>
          <li><span>01</span><strong>Material grade and tensile strength</strong></li>
          <li><span>02</span><strong>Maximum sheet thickness</strong></li>
          <li><span>03</span><strong>Required cutting length</strong></li>
          <li><span>04</span><strong>Production volume and drive type</strong></li>
          <li><span>05</span><strong>Positioning accuracy and control requirements</strong></li>
        </ol>
        <p className="categorySelectorStaticGuideNote">
          Automatic results are preliminary. Requirements outside the maintained selector dataset, including cutting lengths above 6000 mm or unlisted material grades, require manual engineering confirmation.
        </p>
      </aside>

      {dialogOpen ? (
        <div
          className="categorySelectorDialogBackdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDialogOpen(false);
          }}
        >
          <section
            className="categorySelectorDialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-selector-dialog-title"
            data-selector-dialog
          >
            <header>
              <h2 id="category-selector-dialog-title">{match ? content.modalTitle : content.noMatchTitle}</h2>
              <button ref={closeButton} type="button" aria-label="Close machine matches" onClick={() => setDialogOpen(false)}><X aria-hidden="true" /></button>
            </header>
            {match ? (
              <>
                <div className="categorySelectorResults">
                  <ResultCard candidate={match.recommended} badge={content.bestMatchLabel} primary sameCapacity={match.sameCuttingCapacity} content={content} />
                  {match.alternative ? <ResultCard candidate={match.alternative} badge={content.alternativeLabel} primary={false} sameCapacity={match.sameCuttingCapacity} content={content} /> : null}
                </div>
                <p className="categorySelectorSuccess"><span><Check size={16} aria-hidden="true" /></span>{match.alternative ? content.successMessage : "This machine meets your selected cutting requirements."}</p>
                <div className="categorySelectorDialogActions">
                  <Link href={match.recommended.productHref}>{content.viewMachineLabel}</Link>
                  <Link href={quote}>{content.quoteLabel}</Link>
                </div>
              </>
            ) : (
              <div className="categorySelectorNoMatch">
                <p>{content.noMatchDescription}</p>
                <Link href={content.noMatchCtaHref}>{content.noMatchCtaLabel}</Link>
                <button type="button" onClick={() => setDialogOpen(false)}>MODIFY REQUIREMENTS</button>
              </div>
            )}
          </section>
        </div>
      ) : null}
    </>
  );
}
