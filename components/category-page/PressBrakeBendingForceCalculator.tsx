"use client";

import { useState } from "react";

import {
  DEFAULT_PRESS_BRAKE_FORCE_INPUT,
  PRESS_BRAKE_FORCE_MATERIALS,
  calculatePressBrakeForce,
  getDieOpeningRatioWarning,
  suggestVDieOpening,
  validatePressBrakeForceInput,
  type PressBrakeForceErrors,
  type PressBrakeForceInput,
  type PressBrakeForceResult,
} from "@/lib/calculators/pressBrakeForce";
import type { CategoryShearingSelectorContent } from "@/lib/category-page/types";

type FormState = {
  materialId: string;
  tensileStrengthMpa: string;
  thicknessMm: string;
  bendLengthMm: string;
  dieOpeningMm: string;
};

const defaultFormState: FormState = {
  materialId: "mild-steel",
  tensileStrengthMpa: String(DEFAULT_PRESS_BRAKE_FORCE_INPUT.tensileStrengthMpa),
  thicknessMm: String(DEFAULT_PRESS_BRAKE_FORCE_INPUT.thicknessMm),
  bendLengthMm: String(DEFAULT_PRESS_BRAKE_FORCE_INPUT.bendLengthMm),
  dieOpeningMm: String(DEFAULT_PRESS_BRAKE_FORCE_INPUT.dieOpeningMm),
};

function asNumber(value: string) {
  if (!value.trim()) return Number.NaN;
  return Number(value);
}

function toInput(state: FormState): PressBrakeForceInput {
  return {
    tensileStrengthMpa: asNumber(state.tensileStrengthMpa),
    thicknessMm: asNumber(state.thicknessMm),
    bendLengthMm: asNumber(state.bendLengthMm),
    dieOpeningMm: asNumber(state.dieOpeningMm),
  };
}

function editableNumber(value: number) {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(4)));
}

function NumericField({
  id,
  label,
  value,
  error,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange(value: string): void;
}) {
  const errorId = `${id}-error`;
  return (
    <div className="pressBrakeForceField">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min="0"
        step="any"
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? <p id={errorId} role="alert">{error}</p> : null}
    </div>
  );
}

function AirBendingDiagram() {
  return (
    <div className="pressBrakeForceDiagram">
      <svg viewBox="0 0 600 560" role="img" aria-labelledby="air-bending-diagram-title" aria-describedby="air-bending-diagram-description">
        <title id="air-bending-diagram-title">Air bending force diagram</title>
        <desc id="air-bending-diagram-description">An upper punch applies downward force to sheet metal supported by the two shoulders of a lower V-die. Green dimensions identify sheet thickness S and die opening V.</desc>
        <defs>
          <linearGradient id="punch-metal" x1="0" x2="1">
            <stop offset="0" stopColor="#32363D" />
            <stop offset="0.48" stopColor="#5A6068" />
            <stop offset="1" stopColor="#282C32" />
          </linearGradient>
          <linearGradient id="die-metal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#666C74" />
            <stop offset="1" stopColor="#353940" />
          </linearGradient>
          <linearGradient id="sheet-metal" x1="0" x2="1">
            <stop offset="0" stopColor="#8F969E" />
            <stop offset="0.5" stopColor="#F4F6F7" />
            <stop offset="1" stopColor="#90979E" />
          </linearGradient>
          <marker id="force-arrow" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 Z" fill="#80C900" />
          </marker>
        </defs>

        <path d="M225 32 H375 V180 L337 180 L337 260 L315 384 Q300 414 285 384 L263 260 L263 180 L225 180 Z" fill="url(#punch-metal)" stroke="#22262B" strokeWidth="3" />
        <path d="M62 348 H215 L300 433 L385 348 H538 V526 H62 Z" fill="url(#die-metal)" stroke="#22262B" strokeWidth="3" />
        <path d="M86 304 L215 354 L291 421 Q300 427 309 421 L385 354 L514 304" fill="none" stroke="#555B63" strokeWidth="18" strokeLinejoin="round" />
        <path d="M86 298 L215 348 L291 415 Q300 421 309 415 L385 348 L514 298" fill="none" stroke="url(#sheet-metal)" strokeWidth="12" strokeLinejoin="round" />

        <line x1="300" y1="105" x2="300" y2="210" stroke="#80C900" strokeWidth="8" markerEnd="url(#force-arrow)" />
        <text x="276" y="90" fill="#FFFFFF" fontSize="38" fontWeight="700" fontStyle="italic">F</text>

        <line x1="210" y1="465" x2="390" y2="465" stroke="#80C900" strokeWidth="3" markerStart="url(#force-arrow)" markerEnd="url(#force-arrow)" />
        <line x1="210" y1="425" x2="210" y2="490" stroke="#80C900" strokeWidth="3" />
        <line x1="390" y1="425" x2="390" y2="490" stroke="#80C900" strokeWidth="3" />
        <text x="286" y="512" fill="#FFFFFF" fontSize="34" fontWeight="700" fontStyle="italic">V</text>

        <line x1="105" y1="282" x2="87" y2="315" stroke="#80C900" strokeWidth="3" markerStart="url(#force-arrow)" markerEnd="url(#force-arrow)" />
        <text x="58" y="275" fill="#595E66" fontSize="34" fontWeight="700" fontStyle="italic">S</text>
      </svg>
    </div>
  );
}

function safeJsonForHtml(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function PressBrakeBendingForceCalculator({ content }: { content: CategoryShearingSelectorContent }) {
  const calculator = content.calculator!;
  const [form, setForm] = useState<FormState>(defaultFormState);
  const [dieWasManuallyEdited, setDieWasManuallyEdited] = useState(false);
  const [errors, setErrors] = useState<PressBrakeForceErrors>({});
  const [result, setResult] = useState<PressBrakeForceResult | null>(() => calculatePressBrakeForce(DEFAULT_PRESS_BRAKE_FORCE_INPUT));
  const [status, setStatus] = useState<"current" | "stale" | "invalid">("current");

  function markStale(next: FormState) {
    setForm(next);
    setErrors({});
    setStatus("stale");
  }

  function handleMaterial(materialId: string) {
    const material = PRESS_BRAKE_FORCE_MATERIALS.find((candidate) => candidate.id === materialId);
    if (!material) return;
    markStale({
      ...form,
      materialId,
      tensileStrengthMpa: String(material.defaultTensileStrengthMpa),
    });
  }

  function handleThickness(thicknessMm: string) {
    const suggestion = suggestVDieOpening(asNumber(thicknessMm));
    markStale({
      ...form,
      thicknessMm,
      dieOpeningMm: !dieWasManuallyEdited && suggestion !== null
        ? editableNumber(suggestion)
        : form.dieOpeningMm,
    });
  }

  function calculate() {
    const input = toInput(form);
    const nextErrors = validatePressBrakeForceInput(input);
    const nextResult = calculatePressBrakeForce(input);
    setErrors(nextErrors);
    setResult(nextResult);
    setStatus(nextResult ? "current" : "invalid");
  }

  function reset() {
    setForm(defaultFormState);
    setDieWasManuallyEdited(false);
    setErrors({});
    setResult(calculatePressBrakeForce(DEFAULT_PRESS_BRAKE_FORCE_INPUT));
    setStatus("current");
  }

  const ratioWarning = status === "current" && result
    ? getDieOpeningRatioWarning(toInput(form))
    : null;
  const webApplicationJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Press Brake Bending Force Calculator",
    applicationCategory: "EngineeringApplication",
    operatingSystem: "Any",
    description: content.description,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <div className="pressBrakeForceCalculator" data-press-brake-force-calculator>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonForHtml(webApplicationJsonLd) }} />
      <div className="pressBrakeForceGrid">
        <AirBendingDiagram />

        <form
          className="pressBrakeForceForm"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            calculate();
          }}
        >
          <div className="pressBrakeForceField">
            <label htmlFor="press-brake-force-material">{content.materialLabel}</label>
            <select
              id="press-brake-force-material"
              value={form.materialId}
              onChange={(event) => handleMaterial(event.target.value)}
            >
              {PRESS_BRAKE_FORCE_MATERIALS.map((material) => (
                <option key={material.id} value={material.id}>{material.name}</option>
              ))}
            </select>
          </div>

          <NumericField
            id="press-brake-force-strength"
            label={calculator.tensileStrengthLabel}
            value={form.tensileStrengthMpa}
            error={errors.tensileStrengthMpa}
            onChange={(tensileStrengthMpa) => markStale({ ...form, tensileStrengthMpa })}
          />
          <NumericField
            id="press-brake-force-thickness"
            label={content.thicknessLabel}
            value={form.thicknessMm}
            error={errors.thicknessMm}
            onChange={handleThickness}
          />
          <NumericField
            id="press-brake-force-length"
            label={content.lengthLabel}
            value={form.bendLengthMm}
            error={errors.bendLengthMm}
            onChange={(bendLengthMm) => markStale({ ...form, bendLengthMm })}
          />
          <NumericField
            id="press-brake-force-die"
            label={calculator.dieOpeningLabel}
            value={form.dieOpeningMm}
            error={errors.dieOpeningMm}
            onChange={(dieOpeningMm) => {
              setDieWasManuallyEdited(true);
              markStale({ ...form, dieOpeningMm });
            }}
          />

          <button className="pressBrakeForceCalculate" type="submit">{calculator.calculateLabel}</button>

          <section className="pressBrakeForceResult" aria-live="polite" aria-atomic="true">
            <h3>{calculator.requiredForceLabel}</h3>
            {status === "current" && result ? (
              <div>
                <strong>{result.metricTonnes.toFixed(2)} t</strong>
                <span>{result.forceKn.toFixed(2)} kN</span>
              </div>
            ) : status === "stale" ? (
              <p>{calculator.staleResultLabel}</p>
            ) : (
              <p>Enter valid values to calculate bending force.</p>
            )}
          </section>

          {ratioWarning ? <p className="pressBrakeForceWarning" role="status">{ratioWarning}</p> : null}
          <p className="pressBrakeForceDisclaimer">{calculator.resultDisclaimer}</p>
          <button className="pressBrakeForceReset" type="button" onClick={reset}>{content.resetLabel}</button>
        </form>
      </div>
    </div>
  );
}
