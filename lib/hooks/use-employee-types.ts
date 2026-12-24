"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { listEmployeeTypes, type EmployeeTypeOption } from "@/lib/api/employees";
import { QUERY_KEYS } from "@/lib/query-keys";

/** System config key the backend reads employee types (and their basic salaries) from. */
export const EMPLOYEE_TYPES_KEY = "EMPLOYEE_TYPES";

/**
 * The configured employee types as Select options (value = code, label =
 * name), plus `nameFor(code)` to display a stored code. Cached under the
 * "system-configs" root key, so editing EMPLOYEE_TYPES on the System Configs
 * page refreshes every dropdown that uses this hook.
 */
export const useEmployeeTypeOptions = ({ enabled = true }: { enabled?: boolean } = {}) => {
  const query = useQuery({
    queryKey: [...QUERY_KEYS.systemConfigs, "employee-types"],
    queryFn: listEmployeeTypes,
    enabled,
  });

  return useMemo(() => {
    const types: EmployeeTypeOption[] = query.data ?? [];
    const names = new Map(types.map((t) => [t.code, t.name]));
    return {
      ...query,
      types,
      options: types.map((t) => ({ label: t.name, value: t.code })),
      /** Display name for a stored code - the code itself if the type was removed from the config. */
      nameFor: (code: string | null | undefined) => (code ? (names.get(code) ?? code) : null),
    };
  }, [query]);
};
