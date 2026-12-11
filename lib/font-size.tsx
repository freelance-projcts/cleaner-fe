"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";

import {
  BASE_ROOT_PX,
  DEFAULT_FONT_SCALE_INDEX as DEFAULT_INDEX,
  FONT_SCALES,
  FONT_SCALE_STORAGE_KEY,
} from "./font-scale-config";

type FontSizeContextValue = {
  scale: number;
  canIncrease: boolean;
  canDecrease: boolean;
  increase: () => void;
  decrease: () => void;
  reset: () => void;
};

const FontSizeContext = createContext<FontSizeContextValue | null>(null);

// The chosen size lives in localStorage; this tiny store lets React read it
// (default on the server) and re-render when it changes.
const listeners = new Set<() => void>();

const readIndex = () => {
  try {
    const stored = Number(window.localStorage.getItem(FONT_SCALE_STORAGE_KEY));
    const i = FONT_SCALES.indexOf(stored as (typeof FONT_SCALES)[number]);
    return i >= 0 ? i : DEFAULT_INDEX;
  } catch {
    return DEFAULT_INDEX;
  }
};

const writeIndex = (i: number) => {
  const clamped = Math.min(Math.max(i, 0), FONT_SCALES.length - 1);
  try {
    window.localStorage.setItem(FONT_SCALE_STORAGE_KEY, String(FONT_SCALES[clamped]));
  } catch {
    // Storage unavailable (private mode etc.) - nothing to persist to.
  }
  listeners.forEach((l) => l());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  // Keep other open tabs in sync.
  const onStorage = (e: StorageEvent) => {
    if (e.key === FONT_SCALE_STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

export const FontSizeProvider = ({ children }: { children: ReactNode }) => {
  const index = useSyncExternalStore(subscribe, readIndex, () => DEFAULT_INDEX);
  const scale = FONT_SCALES[index];

  // Tailwind sizes are rem-based, so changing the root size scales the page's text.
  useEffect(() => {
    document.documentElement.style.fontSize = scale === 1 ? "" : `${BASE_ROOT_PX * scale}px`;
  }, [scale]);

  const value = useMemo(
    () => ({
      scale,
      canIncrease: index < FONT_SCALES.length - 1,
      canDecrease: index > 0,
      increase: () => writeIndex(index + 1),
      decrease: () => writeIndex(index - 1),
      reset: () => writeIndex(DEFAULT_INDEX),
    }),
    [scale, index]
  );

  return <FontSizeContext.Provider value={value}>{children}</FontSizeContext.Provider>;
};

export const useFontSize = () => {
  const ctx = useContext(FontSizeContext);
  if (!ctx) throw new Error("useFontSize must be used inside FontSizeProvider");
  return ctx;
};
