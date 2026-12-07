"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { listRoles, type Role } from "@/lib/api/roles";
import { QUERY_KEYS } from "@/lib/query-keys";

/** Every role (they're few, so the endpoint isn't paginated) plus Select options. */
export const useRoles = ({ enabled = true }: { enabled?: boolean } = {}) => {
  const query = useQuery({
    queryKey: [...QUERY_KEYS.roles, ""],
    queryFn: () => listRoles(),
    enabled,
  });

  return useMemo(() => {
    const roles: Role[] = query.data ?? [];
    return {
      ...query,
      roles,
      options: roles.map((r) => ({ label: r.name, value: r.id })),
    };
  }, [query]);
};
