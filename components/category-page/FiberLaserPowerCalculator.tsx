"use client";

import { useMemo, useState } from "react";

import {
  selectLaserParameters,
  validateLaserSelectorInput,
  type LaserAssistGas,
  type LaserPerformance,
  type LaserSelectorResult,
} from "@/lib/laser-calculator/selectLaserParameters";
import type { CategoryShearingSelectorContent, LaserPowerCalculatorContent } from "@/lib/category-page/types";

const GAS_LABELS: Record<LaserAssistGas, string> = {
  oxygen: "Oxygen",
  nitrogen: "Nitrogen",
  air: "Air",
};

const PERFORMANCE_LABELS: Record<LaserPerformance, string> = {
  economy: "Economy",
  balanced: "Balanced",
  high: "High Performance",
};

function rangeLabel(value: { min: number; max: number; unit: string } | null, fallback: string) {
  if (!value) return fallback;
  return value.min === value.max
    ? `${value.min} ${value.unit}`
    : `${value.min}–${value.max} ${value.unit}`;
}

function FiberLaserPowerCalculatorInner({ config }: { config: LaserPowerCalculatorContent }) {
  const [materialId, setMaterialId] = useState(config.defaultMaterial);
  const [thickness, setThickness] = useState(String(config.defaultThicknessMm));
  const [assistGas, setAssistGas] = useState<LaserAssistGas>(config.defaultAssistGas);
  const [performance, setPerformance] = useState<LaserPerformance>(config.defaultPerformance);
  const [result, setResult] = useState<LaserSelectorResult | null>(null);
  const [error, setError] = useState("");

  const material = useMemo(
    () => config.materials.find((candidate) => candidate.enabled && candidate.id === materialId),
    [config.materials, materialId],
  );
  const allowedGases = material?.allowedGases ?? [];

  const clearResult = () => {
    setResult(null);
    setError("");
  };

  const onMaterialChange = (nextMaterialId: string) => {
    const nextMaterial = config.materials.find((candidate) => candidate.enabled && candidate.id === nextMaterialId);
    setMaterialId(nextMaterialId);
    if (nextMaterial && !nextMaterial.allowedGases.includes(assistGas)) {
      setAssistGas(nextMaterial.allowedGases[0]);
    }
    clearResult();
  };

  const calculate = () => {
    const input = {
      materialId,
      thicknessMm: Number(thickness),
      assistGas,
      performance,
    };
    const errors = validateLaserSelectorInput(input, config);
    const firstError = errors.material ?? errors.thickness ?? errors.assistGas ?? errors.performance;
    if (firstError) {
      setError(firstError);
      setResult(null);
      return;
    }
    setError("");
    setResult(selectLaserParameters(input, config));
  };

  const reset = () => {
    setMaterialId(config.defaultMaterial);
    setThickness(String(config.defaultThicknessMm));
    setAssistGas(config.defaultAssistGas);
    setPerformance(config.defaultPerformance);
    setResult(null);
    setError("");
  };

  const resultRows = result ? [
    [config.cuttingSpeedLabel, rangeLabel(result.cuttingSpeed, config.dataUnavailableLabel)],
    [config.gasPressureLabel, rangeLabel(result.gasPressure, config.dataUnavailableLabel)],
    [config.nozzleLabel, result.nozzle ? `${result.nozzle.diameter} mm / ${result.nozzle.type}` : config.dataUnavailableLabel],
    [config.focusPositionLabel, result.focusPosition
      ? `${rangeLabel(result.focusPosition, config.dataUnavailableLabel)} / ${result.focusPosition.reference}`
      : config.dataUnavailableLabel],
    [config.cuttingHeightLabel, rangeLabel(result.cuttingHeight, config.dataUnavailableLabel)],
  ] : [];

  return (
    <div className="laserPowerCalculator" data-laser-power-calculator>
      <section className="laserPowerCalculatorInputs" aria-labelledby="laser-calculator-input-title">
        <div className="laserPowerCalculatorPanelHeader">
          <p>01 — INPUT</p>
          <h3 id="laser-calculator-input-title">{config.inputTitle}</h3>
          <span>{config.inputDescription}</span>
        </div>

        <div className="laserPowerCalculatorFields">
          <label>
            <span>{config.materialLabel}</span>
            <select value={materialId} onChange={(event) => onMaterialChange(event.target.value)}>
              {config.materials.filter((item) => item.enabled).map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span>{config.thicknessLabel}</span>
            <input
              type="number"
              min="0.1"
              step="0.1"
              inputMode="decimal"
              value={thickness}
              onChange={(event) => { setThickness(event.target.value); clearResult(); }}
            />
          </label>
          <label>
            <span>{config.assistGasLabel}</span>
            <select
              value={assistGas}
              onChange={(event) => { setAssistGas(event.target.value as LaserAssistGas); clearResult(); }}
            >
              {allowedGases.map((gas) => <option key={gas} value={gas}>{GAS_LABELS[gas]}</option>)}
            </select>
          </label>
          <label>
            <span>{config.performanceLabel}</span>
            <select
              value={performance}
              onChange={(event) => { setPerformance(event.target.value as LaserPerformance); clearResult(); }}
            >
              {(Object.keys(PERFORMANCE_LABELS) as LaserPerformance[]).map((value) => (
                <option key={value} value={value}>{PERFORMANCE_LABELS[value]}</option>
              ))}
            </select>
          </label>
        </div>

        {error ? <p className="laserPowerCalculatorError" role="alert">{error}</p> : null}
        <div className="laserPowerCalculatorActions">
          <button type="button" className="laserPowerCalculatorSubmit" onClick={calculate}>{config.calculateLabel}</button>
          <button type="button" className="laserPowerCalculatorReset" onClick={reset}>{config.resetLabel}</button>
        </div>
      </section>

      <section className="laserPowerCalculatorResults" aria-labelledby="laser-calculator-results-title" aria-live="polite">
        <div className="laserPowerCalculatorPanelHeader">
          <p>02 — RESULT</p>
          <h3 id="laser-calculator-results-title">{config.resultsTitle}</h3>
        </div>

        {result ? (
          <>
            <div className={`laserPowerCalculatorPower laserPowerCalculatorPower--${result.status}`}>
              <span>{config.recommendedPowerLabel}</span>
              <strong>{result.laserPowerKw === null ? "—" : `${result.laserPowerKw} kW`}</strong>
              <small>{GAS_LABELS[assistGas]} assist gas</small>
            </div>
            <dl className="laserPowerCalculatorResultList">
              {resultRows.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd className={value === config.dataUnavailableLabel ? "isUnavailable" : ""}>{value}</dd>
                </div>
              ))}
            </dl>
            <p className={`laserPowerCalculatorStatus laserPowerCalculatorStatus--${result.status}`}>{result.message}</p>
          </>
        ) : (
          <div className="laserPowerCalculatorEmpty">
            <span>REFERENCE + VERIFIED PROCESS DATA</span>
            <p>Enter the cutting requirements and calculate to review the preliminary power reference and available verified process data.</p>
          </div>
        )}
        <p className="laserPowerCalculatorDisclaimer">{config.disclaimer}</p>
      </section>
    </div>
  );
}

export function FiberLaserPowerCalculator({ content }: { content: CategoryShearingSelectorContent }) {
  return content.laserCalculator ? <FiberLaserPowerCalculatorInner config={content.laserCalculator} /> : null;
}
