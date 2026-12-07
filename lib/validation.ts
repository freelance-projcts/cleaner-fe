import type { Rule } from "antd/es/form";

/** Same password policy as the backend: 8+ characters with a letter and a number. */
export const PASSWORD_RULES: Rule[] = [
  { required: true, message: "Password is required." },
  { min: 8, message: "Use at least 8 characters." },
  { max: 100, message: "Use 100 characters or fewer." },
  { pattern: /[A-Za-z]/, message: "Include at least one letter." },
  { pattern: /[0-9]/, message: "Include at least one number." },
];

/** Confirmation field that must match the field named `source`. */
export const confirmRules = (source: string): Rule[] => [
  { required: true, message: "Please confirm the password." },
  ({ getFieldValue }) => ({
    validator: (_, value) =>
      !value || getFieldValue(source) === value
        ? Promise.resolve()
        : Promise.reject(new Error("Passwords do not match.")),
  }),
];
