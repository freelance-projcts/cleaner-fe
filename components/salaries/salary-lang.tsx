"use client";

import { Segmented } from "antd";
import { useSyncExternalStore } from "react";

/** Language of the salary screens (form, details, pay sheet). */
export type Lang = "en" | "si";

const STORAGE_KEY = "salary-form-lang";
const listeners = new Set<() => void>();

const read = (): Lang => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "si" ? "si" : "en";
  } catch {
    return "en";
  }
};

const write = (next: Lang) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage unavailable: the choice just won't be remembered.
  }
  listeners.forEach((l) => l());
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** The chosen language, shared by every salary modal and remembered across visits. */
export const useSalaryLang = () => {
  const lang = useSyncExternalStore(subscribe, read, () => "en" as Lang);
  return [lang, write] as const;
};

export const SalaryLangToggle = ({ value, onChange }: { value: Lang; onChange: (next: Lang) => void }) => (
  <Segmented<Lang>
    size="small"
    value={value}
    onChange={onChange}
    options={[
      { label: "English", value: "en" },
      { label: "සිංහල", value: "si" },
    ]}
  />
);

const SI_MONTHS: Record<string, string> = {
  January: "ජනවාරි",
  February: "පෙබරවාරි",
  March: "මාර්තු",
  April: "අප්‍රේල්",
  May: "මැයි",
  June: "ජූනි",
  July: "ජූලි",
  August: "අගෝස්තු",
  September: "සැප්තැම්බර්",
  October: "ඔක්තෝබර්",
  November: "නොවැම්බර්",
  December: "දෙසැම්බර්",
};

/** "December 2026" -> "දෙසැම්බර් 2026" in Sinhala. */
export const localizePeriod = (label: string, lang: Lang) =>
  lang === "si" ? label.replace(/[A-Z][a-z]+/, (m) => SI_MONTHS[m] ?? m) : label;
