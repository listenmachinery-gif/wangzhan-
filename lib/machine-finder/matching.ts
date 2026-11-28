import { normalizeMachineFinderText } from "@/lib/machine-finder/search";
import type {
  MachineCapabilityEnvelope,
  MachineFinderCriterion,
  MachineFinderMatchRequest,
  MachineFinderMatchResult,
  MachineFinderModel,
} from "@/lib/machine-finder/types";

function unitsMatch(requested: string, configured: string) {
  return normalizeMachineFinderText(requested) === normalizeMachineFinderText(configured);
}

function asNumber(value: unknown) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string" || value.trim() === "") return null;
  const parsed = Number(value.replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
}

function matchesCriterion(criterion: MachineFinderCriterion, requested: string | number | boolean, unit: string) {
  if (!unitsMatch(unit, criterion.unit)) return false;
  if (criterion.operator === "EQUALS") {
    return normalizeMachineFinderText(String(requested)) === normalizeMachineFinderText(String(criterion.value));
  }
  if (criterion.operator === "IN") {
    const options = Array.isArray(criterion.value) ? criterion.value : [criterion.value];
    return options.some((value) => normalizeMachineFinderText(String(value)) === normalizeMachineFinderText(String(requested)));
  }
  const requestedNumber = asNumber(requested);
  if (requestedNumber === null) return false;
  if (criterion.operator === "RANGE") {
    if (!Array.isArray(criterion.value) || criterion.value.length < 2) return false;
    const minimum = asNumber(criterion.value[0]);
    const maximum = asNumber(criterion.value[1]);
    return minimum !== null && maximum !== null && requestedNumber >= minimum && requestedNumber <= maximum;
  }
  const configuredNumber = asNumber(criterion.value);
  if (configuredNumber === null) return false;
  return criterion.operator === "MAX"
    ? requestedNumber <= configuredNumber
    : requestedNumber <= configuredNumber;
}

function criterionSlack(criterion: MachineFinderCriterion, requested: string | number | boolean) {
  const requestedNumber = asNumber(requested);
  if (requestedNumber === null) return 0;
  if (criterion.operator === "RANGE" && Array.isArray(criterion.value)) {
    const minimum = asNumber(criterion.value[0]);
    const maximum = asNumber(criterion.value[1]);
    if (minimum === null || maximum === null || maximum === minimum) return 0;
    return Math.min(requestedNumber - minimum, maximum - requestedNumber) / Math.abs(maximum - minimum);
  }
  const configured = asNumber(criterion.value);
  if (configured === null || configured === 0) return 0;
  return Math.abs(configured - requestedNumber) / Math.abs(configured);
}

function contextMatches(envelope: MachineCapabilityEnvelope, requested: Record<string, string>) {
  return Object.entries(requested).every(([key, value]) => {
    if (!value) return true;
    return normalizeMachineFinderText(envelope.context[key] ?? "") === normalizeMachineFinderText(value);
  });
}

function evaluateEnvelope(envelope: MachineCapabilityEnvelope, request: MachineFinderMatchRequest) {
  if (envelope.status !== "VERIFIED" || !contextMatches(envelope, request.context)) return null;
  const criteria = new Map(envelope.criteria.map((criterion) => [criterion.fieldKey, criterion]));
  let slack = 0;
  for (const fieldKey of request.requiredFieldKeys) {
    const criterion = criteria.get(fieldKey);
    const requested = request.values[fieldKey];
    if (!criterion || requested === undefined || !matchesCriterion(criterion, requested, request.units[fieldKey] ?? "")) return null;
    slack += criterionSlack(criterion, requested);
  }
  return slack;
}

export function matchMachineModels(models: MachineFinderModel[], request: MachineFinderMatchRequest): MachineFinderMatchResult {
  const missingFieldKeys = request.requiredFieldKeys.filter((fieldKey) => {
    const value = request.values[fieldKey];
    return value === undefined || value === null || value === "";
  });
  if (missingFieldKeys.length) {
    return { status: "INCOMPLETE", model: null, envelope: null, candidateCount: 0, missingFieldKeys };
  }

  const candidates = models.flatMap((model) => {
    if (!model.active) return [];
    return model.envelopes.flatMap((envelope) => {
      const slack = evaluateEnvelope(envelope, request);
      return slack === null ? [] : [{ model, envelope, slack }];
    });
  }).sort((left, right) => left.slack - right.slack || left.model.priority - right.model.priority || left.model.id.localeCompare(right.model.id));

  const winner = candidates[0];
  if (!winner) return { status: "REVIEW_REQUIRED", model: null, envelope: null, candidateCount: 0, missingFieldKeys: [] };
  return {
    status: "MATCH",
    model: winner.model,
    envelope: winner.envelope,
    candidateCount: new Set(candidates.map((candidate) => candidate.model.id)).size,
    missingFieldKeys: [],
  };
}
