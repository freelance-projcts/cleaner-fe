"use client";

import { useQuery } from "@tanstack/react-query";

import { listSystemConfigs } from "@/lib/api/system-configs";
import { QUERY_KEYS } from "@/lib/query-keys";

export const BASIC_SALARY_KEY = "BASIC_SALARY";

/**
 * The per-day basic salary from System Configs (key BASIC_SALARY).
 * `rate` is undefined while loading, or null if the config is missing / not a number.
 */
export const useBasicSalary = () => {
  const query = useQuery({
    queryKey: [...QUERY_KEYS.systemConfigs, { key: BASIC_SALARY_KEY }],
    queryFn: () => listSystemConfigs({ search: BASIC_SALARY_KEY, pageSize: 100 }),
    select: (res) => {
      const config = res.items.find((c) => c.key === BASIC_SALARY_KEY);
      const n = config ? Number(config.typedValue ?? config.value) : NaN;
      return Number.isFinite(n) ? n : null;
    },
  });
  return { rate: query.data, isLoading: query.isLoading, isError: query.isError, refetch: query.refetch };
};
