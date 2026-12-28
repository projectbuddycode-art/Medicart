export const CLASSIFICATIONS = [
  "OTC",
  "WELLNESS",
  "COSMETIC",
  "DEVICE",
  "SCHEDULE_H",
  "SCHEDULE_H1",
  "SCHEDULE_X",
] as const;

export type Classification = (typeof CLASSIFICATIONS)[number];

export const RESTRICTED_SCHEDULES: Classification[] = [
  "SCHEDULE_H",
  "SCHEDULE_H1",
  "SCHEDULE_X",
];

export const UNRESTRICTED_CLASSES: Classification[] = [
  "OTC",
  "WELLNESS",
  "COSMETIC",
  "DEVICE",
];

export type CommerceSettings = {
  onlineDispensingEnabled: boolean;
  enquiryFirstMode: boolean;
};

export type ClassifiedProduct = {
  classification: Classification;
  requiresPrescription: boolean;
  scheduleH1RecordRequired: boolean;
  scheduleXControls: boolean;
  checkoutAllowed: boolean;
};

export function isRestrictedSchedule(classification: Classification) {
  return RESTRICTED_SCHEDULES.includes(classification);
}

export function requiresPrescription(classification: Classification) {
  return isRestrictedSchedule(classification);
}

export function requiresScheduleH1Record(classification: Classification) {
  return classification === "SCHEDULE_H1";
}

export function requiresScheduleXControls(classification: Classification) {
  return classification === "SCHEDULE_X";
}

export function classificationLabel(classification: Classification) {
  switch (classification) {
    case "OTC":
      return "General healthcare";
    case "WELLNESS":
      return "Wellness";
    case "COSMETIC":
      return "Personal care";
    case "DEVICE":
      return "Medical device";
    case "SCHEDULE_H":
      return "Schedule H — prescription required";
    case "SCHEDULE_H1":
      return "Schedule H1 — additional recordkeeping";
    case "SCHEDULE_X":
      return "Schedule X — special restrictions";
  }
}

export function classificationShort(classification: Classification) {
  switch (classification) {
    case "OTC":
      return "OTC";
    case "WELLNESS":
      return "Wellness";
    case "COSMETIC":
      return "Care";
    case "DEVICE":
      return "Device";
    case "SCHEDULE_H":
      return "Rx · H";
    case "SCHEDULE_H1":
      return "Rx · H1";
    case "SCHEDULE_X":
      return "Rx · X";
  }
}

export function canEnterUnrestrictedCheckout(
  product: ClassifiedProduct,
  settings: CommerceSettings,
) {
  if (!settings.onlineDispensingEnabled) return false;
  if (settings.enquiryFirstMode) return false;
  if (!product.checkoutAllowed) return false;
  if (product.requiresPrescription) return false;
  if (isRestrictedSchedule(product.classification)) return false;
  return UNRESTRICTED_CLASSES.includes(product.classification);
}

export function assertNotUnrestrictedDispense(
  product: ClassifiedProduct,
  settings: CommerceSettings,
) {
  if (isRestrictedSchedule(product.classification) || product.requiresPrescription) {
    throw new Error(
      "Restricted medicines cannot enter an unrestricted purchase workflow. A prescription and pharmacist review are required.",
    );
  }
  if (!settings.onlineDispensingEnabled || settings.enquiryFirstMode) {
    throw new Error(
      "Online dispensing is not enabled. This pharmacy is operating in enquiry-first mode pending licence review.",
    );
  }
  if (!product.checkoutAllowed) {
    throw new Error("This product is not enabled for checkout.");
  }
}

export function deriveClassificationFlags(classification: Classification) {
  return {
    requiresPrescription: requiresPrescription(classification),
    scheduleH1RecordRequired: requiresScheduleH1Record(classification),
    scheduleXControls: requiresScheduleXControls(classification),
    checkoutAllowed: false,
  };
}

export function searchMatches(query: string, product: {
  name: string;
  sku: string;
  genericName?: string;
  manufacturer?: string;
  brandName?: string;
}) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [
    product.name,
    product.sku,
    product.genericName ?? "",
    product.manufacturer ?? "",
    product.brandName ?? "",
  ]
    .join(" ")
    .toLowerCase()
    .includes(q);
}
