"use client";

import { Check, Copy, Link2, Printer, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  PRESS_BRAKE_BENDING_METHODS,
  PRESS_BRAKE_MATERIALS,
  type BendingMethod,
  type DieOpeningMode,
} from "@/data/press-brake-tonnage-calculator";
import {
  DEFAULT_PRESS_BRAKE_CALCULATOR_STATE,
  calculatePressBrakeTonnage,
  inchesToMm,
  ksiToMpa,
  mmToInches,
  mpaToKsi,
  parseCalculatorState,
  resolveDieOpeningMm,
  serializeCalculatorState,
  validatePressBrakeCalculatorInput,
  type PressBrakeCalculatorState,
  type UnitSystem,
} from "@/lib/category-page/press-brake-tonnage-calculator";
import type { CategoryShearingSelectorContent } from "@/lib/category-page/types";

type CalculatorContent = NonNullable<CategoryShearingSelectorContent["calculator"]>;

function rounded(value: number, digits: number) {
  if (!Number.isFinite(value)) return "";
  return String(Number(value.toFixed(digits)));
}

function format(value: number, digits = 2) {
  return new Intl.NumberFormat("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
}

function displayLength(valueMm: number, unit: UnitSystem) {
  return unit === "metric" ? rounded(valueMm, 4) : rounded(mmToInches(valueMm), 4);
}

function displayStrength(valueMpa: number, unit: UnitSystem) {
  return unit === "metric" ? rounded(valueMpa, 3) : rounded(mpaToKsi(valueMpa), 3);
}

function parseDisplay(raw: string, unit: UnitSystem, kind: "length" | "strength") {
  if (!raw.trim()) return Number.NaN;
  const value = Number(raw);
  if (!Number.isFinite(value)) return Number.NaN;
  if (unit === "metric") return value;
  return kind === "length" ? inchesToMm(value) : ksiToMpa(value);
}

function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange(value: T): void;
}) {
  return (
    <fieldset className="pressBrakeCalculatorSegmented">
      <legend>{label}</legend>
      <div>
        {options.map((option) => (
          <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}>
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function NumericField({
  label,
  value,
  unit,
  error,
  readOnly = false,
  onChange,
}: {
  label: string;
  value: string;
  unit: string;
  error?: string;
  readOnly?: boolean;
  onChange(value: string): void;
}) {
  const errorId = `${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-error`;
  return (
    <label className="pressBrakeCalculatorField">
      <span>{label}</span>
      <span className="pressBrakeCalculatorInputWrap">
        <input
          aria-label={label}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          inputMode="decimal"
          type="number"
          step="any"
          value={value}
          readOnly={readOnly}
          onChange={(event) => onChange(event.target.value)}
        />
        <b>{unit}</b>
      </span>
      {error ? <small id={errorId} role="alert">{error}</small> : null}
    </label>
  );
}

function resultText(state: PressBrakeCalculatorState, result: NonNullable<ReturnType<typeof calculatePressBrakeTonnage>>) {
  return [
    "ZYRON Press Brake Tonnage Calculator",
    `Material: ${PRESS_BRAKE_MATERIALS.find((material) => material.id === state.materialId)?.name ?? state.materialId}`,
    `UTS: ${format(state.tensileStrengthMpa)} MPa`,
    `Sheet Thickness: ${format(state.thicknessMm)} mm`,
    `Bend Length: ${format(state.bendLengthMm)} mm`,
    `V-Die Opening: ${format(result.dieOpeningMm)} mm`,
    `Bending Method: ${PRESS_BRAKE_BENDING_METHODS.find((method) => method.id === state.bendingMethod)?.name ?? state.bendingMethod}`,
    `Required Bending Force: ${format(result.metricTons)} Metric Tons / ${format(result.requiredForceKn)} kN / ${format(result.usTons)} US Tons`,
    `Recommended Minimum Capacity (${format(state.safetyMarginPercent, 0)}% margin): ${format(result.recommendedCapacityMetricTons)} Metric Tons`,
  ].join("\n");
}

function safeJsonForHtml(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function PressBrakeTonnageCalculator({ content }: { content: CategoryShearingSelectorContent }) {
  const calculator = content.calculator as CalculatorContent;
  const defaultState = useMemo(() => ({
    ...DEFAULT_PRESS_BRAKE_CALCULATOR_STATE,
    safetyMarginPercent: calculator.safetyMarginDefault,
  }), [calculator.safetyMarginDefault]);
  const [state, setState] = useState<PressBrakeCalculatorState>(defaultState);
  const [copied, setCopied] = useState<"results" | "link" | "error" | null>(null);
  const resultsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const restored = parseCalculatorState(new URLSearchParams(window.location.search));
    const candidate = restored === DEFAULT_PRESS_BRAKE_CALCULATOR_STATE ? defaultState : restored;
    setState({
      ...candidate,
      safetyMarginPercent: Math.min(calculator.safetyMarginMax, Math.max(calculator.safetyMarginMin, candidate.safetyMarginPercent)),
    });
  }, [calculator.safetyMarginMax, calculator.safetyMarginMin, defaultState]);

  const errors = validatePressBrakeCalculatorInput(state);
  const result = calculatePressBrakeTonnage(state);
  const dieOpeningMm = resolveDieOpeningMm(state);
  const lengthUnit = state.unitSystem === "metric" ? "mm" : "in";
  const strengthUnit = state.unitSystem === "metric" ? "MPa" : "ksi";

  function update(patch: Partial<PressBrakeCalculatorState>) {
    setState((current) => ({ ...current, ...patch }));
    setCopied(null);
  }

  function setUnitSystem(unitSystem: UnitSystem) {
    update({ unitSystem });
  }

  function reset() {
    setState(defaultState);
    setCopied(null);
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "machine-selector";
    window.history.replaceState({}, "", url);
  }

  async function copyResults() {
    if (!result || !navigator.clipboard) {
      setCopied("error");
      return;
    }
    try {
      await navigator.clipboard.writeText(resultText(state, result));
      setCopied("results");
    } catch {
      setCopied("error");
    }
  }

  async function copyLink() {
    if (!result || !navigator.clipboard) {
      setCopied("error");
      return;
    }
    const url = new URL(window.location.href);
    url.search = serializeCalculatorState(state).toString();
    url.hash = "machine-selector";
    window.history.replaceState({}, "", url);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied("link");
    } catch {
      setCopied("error");
    }
  }

  const webApplicationJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Press Brake Tonnage Calculator",
    applicationCategory: "EngineeringApplication",
    operatingSystem: "Any",
    description: content.description,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <div className="pressBrakeCalculator" data-press-brake-tonnage-calculator>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonForHtml(webApplicationJsonLd) }} />
      <div className="pressBrakeCalculatorGrid">
        <form
          className="pressBrakeCalculatorInputs"
          onSubmit={(event) => {
            event.preventDefault();
            if (result) resultsRef.current?.focus();
          }}
          noValidate
        >
          <header>
            <p>{content.formTitle}</p>
            <h3>{calculator.inputTitle}</h3>
            <span>{calculator.inputDescription}</span>
          </header>

          <SegmentedControl<UnitSystem>
            label={calculator.unitSystemLabel}
            value={state.unitSystem}
            options={[{ value: "metric", label: "Metric" }, { value: "imperial", label: "Imperial" }]}
            onChange={setUnitSystem}
          />

          <div className="pressBrakeCalculatorFields">
            <label className="pressBrakeCalculatorField pressBrakeCalculatorFieldWide">
              <span>{content.materialLabel}</span>
              <select
                aria-label={content.materialLabel}
                value={state.materialId}
                onChange={(event) => {
                  const material = PRESS_BRAKE_MATERIALS.find((candidate) => candidate.id === event.target.value);
                  if (material) update({ materialId: material.id, tensileStrengthMpa: material.defaultUtsMpa });
                }}
              >
                {PRESS_BRAKE_MATERIALS.map((material) => <option key={material.id} value={material.id}>{material.name}</option>)}
              </select>
            </label>

            <NumericField
              label={calculator.tensileStrengthLabel}
              value={displayStrength(state.tensileStrengthMpa, state.unitSystem)}
              unit={strengthUnit}
              error={errors.tensileStrengthMpa}
              onChange={(value) => update({ tensileStrengthMpa: parseDisplay(value, state.unitSystem, "strength") })}
            />
            <NumericField
              label={content.thicknessLabel}
              value={displayLength(state.thicknessMm, state.unitSystem)}
              unit={lengthUnit}
              error={errors.thicknessMm}
              onChange={(value) => update({ thicknessMm: parseDisplay(value, state.unitSystem, "length") })}
            />
            <NumericField
              label={content.lengthLabel}
              value={displayLength(state.bendLengthMm, state.unitSystem)}
              unit={lengthUnit}
              error={errors.bendLengthMm}
              onChange={(value) => update({ bendLengthMm: parseDisplay(value, state.unitSystem, "length") })}
            />
          </div>

          <SegmentedControl<DieOpeningMode>
            label={calculator.dieModeLabel}
            value={state.dieMode}
            options={[
              { value: "minimum", label: "Minimum" },
              { value: "optimal", label: "Optimal" },
              { value: "maximum", label: "Maximum" },
              { value: "custom", label: "Custom" },
            ]}
            onChange={(dieMode) => update({ dieMode })}
          />

          <NumericField
            label={calculator.dieOpeningLabel}
            value={dieOpeningMm === null ? "" : displayLength(dieOpeningMm, state.unitSystem)}
            unit={lengthUnit}
            error={errors.dieOpeningMm}
            readOnly={state.dieMode !== "custom"}
            onChange={(value) => update({ customDieOpeningMm: parseDisplay(value, state.unitSystem, "length") })}
          />

          <SegmentedControl<BendingMethod>
            label={calculator.bendingMethodLabel}
            value={state.bendingMethod}
            options={PRESS_BRAKE_BENDING_METHODS.map((method) => ({ value: method.id, label: method.name }))}
            onChange={(bendingMethod) => update({ bendingMethod })}
          />

          <label className="pressBrakeCalculatorMargin">
            <span><b>{calculator.safetyMarginLabel}</b><strong>{format(state.safetyMarginPercent, 0)}%</strong></span>
            <input
              aria-label={calculator.safetyMarginLabel}
              type="range"
              min={calculator.safetyMarginMin}
              max={calculator.safetyMarginMax}
              step="1"
              value={Number.isFinite(state.safetyMarginPercent) ? state.safetyMarginPercent : calculator.safetyMarginDefault}
              onChange={(event) => update({ safetyMarginPercent: event.target.valueAsNumber })}
            />
            {errors.safetyMarginPercent ? <small role="alert">{errors.safetyMarginPercent}</small> : null}
          </label>

          <p className="pressBrakeCalculatorSource">{calculator.materialSourceNote}</p>
          <div className="pressBrakeCalculatorFormActions">
            <button type="submit">{calculator.calculateLabel}</button>
            <button type="button" onClick={reset}><RotateCcw size={16} aria-hidden="true" />{content.resetLabel}</button>
          </div>
        </form>

        <section ref={resultsRef} className="pressBrakeCalculatorResults" tabIndex={-1} aria-live="polite">
          <header>
            <div><p>{calculator.liveLabel}</p><h3>{calculator.resultsTitle}</h3></div>
            <span aria-hidden="true" />
          </header>
          {result ? (
            <>
              <dl className="pressBrakeCalculatorPrintSummary" aria-label="Calculation inputs">
                <div><dt>Material</dt><dd>{PRESS_BRAKE_MATERIALS.find((material) => material.id === state.materialId)?.name ?? state.materialId}</dd></div>
                <div><dt>UTS</dt><dd>{format(state.tensileStrengthMpa)} MPa</dd></div>
                <div><dt>Sheet Thickness</dt><dd>{format(state.thicknessMm)} mm</dd></div>
                <div><dt>Bend Length</dt><dd>{format(state.bendLengthMm)} mm</dd></div>
                <div><dt>V-Die Opening</dt><dd>{format(result.dieOpeningMm)} mm</dd></div>
                <div><dt>Bending Method</dt><dd>{PRESS_BRAKE_BENDING_METHODS.find((method) => method.id === state.bendingMethod)?.name}</dd></div>
              </dl>
              <div className="pressBrakeCalculatorPrimaryResult">
                <span>{calculator.requiredForceLabel}</span>
                {state.unitSystem === "metric" ? (
                  <><strong>{format(result.metricTons)} Metric Tons</strong><p>{format(result.requiredForceKn)} kN</p><p>{format(result.usTons)} US Tons</p></>
                ) : (
                  <><strong>{format(result.usTons)} US Tons</strong><p>{format(result.requiredForceLbf, 0)} lbf</p><p>{format(result.metricTons)} Metric Tons</p></>
                )}
              </div>
              <dl className="pressBrakeCalculatorMetrics">
                <div><dt>{calculator.forcePerLengthLabel}</dt><dd>{state.unitSystem === "metric" ? `${format(result.forcePerMeterMetricTons)} T/m · ${format(result.forcePerMeterKn)} kN/m` : `${format(result.forcePerFootUsTons)} US tons/ft · ${format(result.forcePerFootLbf, 0)} lbf/ft`}</dd></div>
                <div><dt>{calculator.dieOpeningLabel}</dt><dd>{state.unitSystem === "metric" ? `${format(result.dieOpeningMm)} mm` : `${format(mmToInches(result.dieOpeningMm), 4)} in`} <small>({state.dieMode})</small></dd></div>
                <div><dt>{calculator.dieRatioLabel}</dt><dd>{format(result.dieThicknessRatio)} × t</dd></div>
                <div><dt>{calculator.radiusLabel}</dt><dd>{result.insideRadiusMm === null ? `Not estimated for ${PRESS_BRAKE_BENDING_METHODS.find((method) => method.id === state.bendingMethod)?.name}` : state.unitSystem === "metric" ? `${format(result.insideRadiusMm)} mm` : `${format(mmToInches(result.insideRadiusMm), 4)} in`}<small>{result.insideRadiusMm === null ? "Use confirmed tooling and process data." : "Natural air-bend estimate."}</small></dd></div>
                <div><dt>{calculator.flangeLabel}</dt><dd>{state.unitSystem === "metric" ? `${format(result.minimumFlangeMm)} mm` : `${format(mmToInches(result.minimumFlangeMm), 4)} in`}<small>90° simplified estimate.</small></dd></div>
                <div className="pressBrakeCalculatorCapacity"><dt>{calculator.capacityLabel}</dt><dd>{state.unitSystem === "metric" ? `${format(result.recommendedCapacityMetricTons)} Metric Tons` : `${format(result.recommendedCapacityUsTons)} US Tons`}<small>Includes {format(state.safetyMarginPercent, 0)}% safety margin.</small></dd></div>
              </dl>
              <p className="pressBrakeCalculatorMethodNote">{calculator.methodDisclaimer}</p>
              <div className="pressBrakeCalculatorResultActions">
                <button type="button" onClick={copyResults}>{copied === "results" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}{copied === "results" ? calculator.copiedLabel : copied === "error" ? "Copy failed" : calculator.copyResultsLabel}</button>
                <button type="button" onClick={copyLink}>{copied === "link" ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}{copied === "link" ? calculator.copiedLabel : copied === "error" ? "Copy failed" : calculator.copyLinkLabel}</button>
                <button type="button" onClick={() => window.print()}><Printer size={16} aria-hidden="true" />{calculator.printLabel}</button>
              </div>
            </>
          ) : <p className="pressBrakeCalculatorEmpty">Enter valid values to calculate bending force.</p>}
        </section>
      </div>

      <p className="pressBrakeCalculatorSelectionNote">{calculator.selectionDisclaimer}</p>

      <aside className="pressBrakeCalculatorRecommendation">
        <div><p>ENGINEERING REVIEW</p><h3>{calculator.recommendationTitle}</h3><span>{calculator.recommendationDescription}</span></div>
        <Link href={calculator.recommendationHref}>{calculator.recommendationButtonLabel}</Link>
      </aside>

      <div className="pressBrakeCalculatorEducation">
        {calculator.sections.map((section, index) => (
          <article key={section.id}><span>{String(index + 1).padStart(2, "0")}</span><h3>{section.title}</h3><p>{section.description}</p></article>
        ))}
      </div>

      <section className="pressBrakeCalculatorFaq" aria-labelledby="press-brake-calculator-faq-title">
        <p>ENGINEERING FAQ</p>
        <h3 id="press-brake-calculator-faq-title">Frequently Asked Questions</h3>
        <div>{calculator.faqs.map((faq, index) => <details key={faq.id} open={index === 0}><summary><h4>{faq.question}</h4><span aria-hidden="true">+</span></summary><p>{faq.answer}</p></details>)}</div>
      </section>
    </div>
  );
}
