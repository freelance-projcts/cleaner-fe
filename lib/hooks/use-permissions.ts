import { useMemo } from "react";

import type { PermissionKey } from "@/constants/permissions";
import { useCurrentUser } from "./use-current-user";

/**
 * What the signed-in user may do, from the permission keys the backend sent
 * with their profile. Use `can()` to hide pages, menu items and buttons; the
 * backend still checks every request, so this is about UX, not security.
 */
export const usePermissions = () => {
  const { data } = useCurrentUser();

  return useMemo(() => {
    const granted = new Set<PermissionKey>(data?.permissions ?? []);
    const can = (key: PermissionKey) => granted.has(key);
    return {
      can,
      canAny: (...keys: PermissionKey[]) => keys.some(can),
      isSuperAdmin: data?.user.role.isSuperAdmin ?? false,
    };
  }, [data]);
};
