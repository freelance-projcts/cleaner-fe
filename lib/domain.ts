export const GENDERS = ["MALE", "FEMALE", "OTHER"] as const;
export type Gender = (typeof GENDERS)[number];

export const GENDER_LABELS: Record<Gender, string> = {
  MALE: "Male",
  FEMALE: "Female",
  OTHER: "Other",
};

export const GENDER_OPTIONS = GENDERS.map((value) => ({ value, label: GENDER_LABELS[value] }));

export const CONFIG_VALUE_TYPES = ["STRING", "NUMBER", "BOOLEAN", "JSON"] as const;
export type ConfigValueType = (typeof CONFIG_VALUE_TYPES)[number];

export const CONFIG_VALUE_TYPE_LABELS: Record<ConfigValueType, string> = {
  STRING: "Text",
  NUMBER: "Number",
  BOOLEAN: "Yes / No",
  JSON: "JSON",
};

/** Sri Lankan NIC: 9 digits + V/X (old) or 12 digits (new) - same rule as the backend. */
export const NIC_PATTERN = /^(\d{9}[VvXx]|\d{12})$/;
export const MOBILE_PATTERN = /^[0-9+\-\s]{7,15}$/;
