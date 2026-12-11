"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "sidebar-collapsed";
const listeners = new Set<() => void>();

const read = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const setCollapsed = (collapsed: boolean) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(collapsed));
  } catch {
    // Storage unavailable - nothing to persist to.
  }
  listeners.forEach((l) => l());
};

/** Whether the desktop sidebar is collapsed to icons only. Remembered in localStorage. */
export const useSidebarCollapsed = () => {
  const collapsed = useSyncExternalStore(subscribe, read, () => false);
  return { collapsed, toggle: () => setCollapsed(!collapsed) };
};
