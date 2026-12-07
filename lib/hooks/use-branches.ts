"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { listAllBranches, type Branch } from "@/lib/api/branches";
import { QUERY_KEYS } from "@/lib/query-keys";

/**
 * Every branch as Select options. Shares the "branches" root key with the
 * Branches page, so adding or renaming a branch there refreshes every
 * dropdown that uses this hook.
 */
export const useBranchOptions = ({ enabled = true }: { enabled?: boolean } = {}) => {
  const query = useQuery({
    queryKey: [...QUERY_KEYS.branches, "all"],
    queryFn: listAllBranches,
    enabled,
  });

  return useMemo(() => {
    const branches: Branch[] = query.data ?? [];
    return {
      ...query,
      branches,
      options: branches.map((b) => ({ label: `${b.name} (${b.city})`, value: b.id })),
    };
  }, [query]);
};
