"use client";

import Image from "next/image";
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
      <Image
        src="/_optimized/products/bending/press-brake-bending-force-diagram.webp"
        alt="Air bending force diagram"
        width={1293}
        height={1217}
        sizes="(max-width: 767px) 100vw, (max-width: 1023px) 42vw, 560px"
      />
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
  const currentInput = toInput(form);
  const errors: PressBrakeForceErrors = validatePressBrakeForceInput(currentInput);
  const result = calculatePressBrakeForce(currentInput);

  function updateForm(next: FormState) {
    setForm(next);
  }

  function handleMaterial(materialId: string) {
    const material = PRESS_BRAKE_FORCE_MATERIALS.find((candidate) => candidate.id === materialId);
    if (!material) return;
    updateForm({
      ...form,
      materialId,
      tensileStrengthMpa: String(material.defaultTensileStrengthMpa),
    });
  }

  function handleThickness(thicknessMm: string) {
    const suggestion = suggestVDieOpening(asNumber(thicknessMm));
    updateForm({
      ...form,
      thicknessMm,
      dieOpeningMm: !dieWasManuallyEdited && suggestion !== null
        ? editableNumber(suggestion)
        : form.dieOpeningMm,
    });
  }

  function reset() {
    setForm({ ...defaultFormState });
    setDieWasManuallyEdited(false);
  }

  const ratioWarning = result
    ? getDieOpeningRatioWarning(currentInput)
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
            onChange={(tensileStrengthMpa) => updateForm({ ...form, tensileStrengthMpa })}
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
            onChange={(bendLengthMm) => updateForm({ ...form, bendLengthMm })}
          />
          <NumericField
            id="press-brake-force-die"
            label={calculator.dieOpeningLabel}
            value={form.dieOpeningMm}
            error={errors.dieOpeningMm}
            onChange={(dieOpeningMm) => {
              setDieWasManuallyEdited(true);
              updateForm({ ...form, dieOpeningMm });
            }}
          />

          <button className="pressBrakeForceCalculate" type="submit">{calculator.calculateLabel}</button>

          <section className="pressBrakeForceResult" aria-live="polite" aria-atomic="true">
            <h3>{calculator.requiredForceLabel}</h3>
            {result ? (
              <div>
                <strong>{result.metricTonnes.toFixed(2)} t</strong>
                <span>{result.forceKn.toFixed(2)} kN</span>
              </div>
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
