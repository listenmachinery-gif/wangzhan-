export type MachineFinderRecordStatus = "DRAFT" | "VERIFIED" | "DISABLED";

export type MachineFinderCriterionOperator =
  | "EQUALS"
  | "IN"
  | "MAX"
  | "MIN"
  | "RANGE";

export type MachineFinderCriterion = {
  fieldKey: string;
  operator: MachineFinderCriterionOperator;
  value: string | number | boolean | string[] | number[];
  unit: string;
};

export type MachineCapabilityEnvelope = {
  id: string;
  status: MachineFinderRecordStatus;
  context: Record<string, string>;
  criteria: MachineFinderCriterion[];
};

export type MachineFinderModel = {
  id: string;
  productId: string;
  productSlug: string;
  productName: string;
  name: string;
  sku: string | null;
  priority: number;
  active: boolean;
  envelopes: MachineCapabilityEnvelope[];
};

export type MachineFinderItem = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  categoryKey: string;
  categorySlug: string;
  categoryName: string;
  image: string;
  imageAlt: string;
  position: number;
  aliases: string[];
  models: MachineFinderModel[];
  selectionFields?: MachineSelectionField[];
};

export type MachineSelectionField = {
  id: string;
  key: string;
  label: string;
  type: "SELECT" | "NUMBER" | "TEXT";
  unit: string;
  required: boolean;
  options: Array<{ label: string; value: string }>;
  placeholder: string;
  position: number;
};

export type MachineFinderMatchRequest = {
  values: Record<string, string | number | boolean>;
  units: Record<string, string>;
  requiredFieldKeys: string[];
  context: Record<string, string>;
};

export type MachineFinderMatchResult = {
  status: "INCOMPLETE" | "MATCH" | "REVIEW_REQUIRED";
  model: MachineFinderModel | null;
  envelope: MachineCapabilityEnvelope | null;
  candidateCount: number;
  missingFieldKeys: string[];
};
