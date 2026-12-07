import { ApiError } from "@/lib/api/client";

export const formatDate = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
    : "-";

export const formatDateTime = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Never";

export const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

/** The backend's error message when there is one, otherwise a friendly fallback. */
export const errorMessage = (err: unknown, fallback: string) =>
  err instanceof ApiError ? err.message : fallback;

/**
 * Calendar dates (e.g. an employee's appoint date) are stored at UTC midnight,
 * so format them in UTC to show the same day in every timezone.
 */
export const formatDay = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      })
    : "-";

/** "Showing 1-10 of 42 employees" for table footers (hyphen, not an en dash). */
export const showTotal = (noun: string) => (total: number, range: [number, number]) =>
  `Showing ${range[0]}-${range[1]} of ${total} ${noun}`;
