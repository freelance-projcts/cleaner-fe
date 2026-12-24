"use client";

import { Segmented } from "antd";
import { useSyncExternalStore } from "react";

/** Languages the salary strings are written in. */
export type Lang = "en" | "si" | "ta";
/** Languages the salary form and details can be switched between. */
export type SalaryLang = "en" | "si";

const STORAGE_KEY = "salary-form-lang";
const listeners = new Set<() => void>();

const read = (): SalaryLang => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "si" ? "si" : "en";
  } catch {
    return "en";
  }
};

const write = (next: SalaryLang) => {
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

/** The chosen language, shared by the salary form and details, and remembered across visits. */
export const useSalaryLang = () => {
  const lang = useSyncExternalStore(subscribe, read, () => "en" as SalaryLang);
  return [lang, write] as const;
};

export const SalaryLangToggle = ({ value, onChange }: { value: SalaryLang; onChange: (next: SalaryLang) => void }) => (
  <Segmented<SalaryLang>
    size="small"
    value={value}
    onChange={onChange}
    options={[
      { label: "English", value: "en" },
      { label: "සිංහල", value: "si" },
    ]}
  />
);

/**
 * "Net salary", "ශුද්ධ වැටුප", "நிகரச் சம்பளம்" -> "Net salary/ශුද්ධ වැටුප/நிகரச் சம்பளம்".
 * Text that is the same in every language (e.g. "EPF") is shown once.
 */
export const allLangs = (...texts: string[]) => [...new Set(texts)].join("/");

/** Turns an { en, si, ta } string table into one table of combined "English/සිංහල/தமிழ்" strings (pay sheet). */
export const multilingual = <K extends string>(text: Record<Lang, Record<K, string>>) =>
  Object.fromEntries(
    Object.keys(text.en).map((k) => [k, allLangs(text.en[k as K], text.si[k as K], text.ta[k as K])]),
  ) as Record<K, string>;

const MONTHS: Record<string, [si: string, ta: string]> = {
  January: ["ජනවාරි", "ஜனவரி"],
  February: ["පෙබරවාරි", "பெப்ரவரி"],
  March: ["මාර්තු", "மார்ச்"],
  April: ["අප්‍රේල්", "ஏப்ரல்"],
  May: ["මැයි", "மே"],
  June: ["ජූනි", "ஜூன்"],
  July: ["ජූලි", "ஜூலை"],
  August: ["අගෝස්තු", "ஓகஸ்ட்"],
  September: ["සැප්තැම්බර්", "செப்டெம்பர்"],
  October: ["ඔක්තෝබර්", "ஒக்டோபர்"],
  November: ["නොවැම්බර්", "நவம்பர்"],
  December: ["දෙසැම්බර්", "டிசம்பர்"],
};

/**
 * "December 2026" -> "දෙසැම්බර් 2026" in Sinhala, or with "all" (pay sheet)
 * "December/දෙසැම්බර්/டிசம்பர் 2026".
 */
export const localizePeriod = (label: string, lang: SalaryLang | "all") =>
  lang === "en"
    ? label
    : label.replace(/[A-Z][a-z]+/, (m) =>
        MONTHS[m] ? (lang === "si" ? MONTHS[m][0] : allLangs(m, ...MONTHS[m])) : m,
      );
