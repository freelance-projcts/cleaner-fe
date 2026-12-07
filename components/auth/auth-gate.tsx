"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { FullPageSpinner } from "@/components/common/full-page-spinner";
import ROUTES from "@/constants/routes";
import { canAccessRoute } from "@/constants/route-access";
import { useCurrentUser } from "@/lib/hooks/use-current-user";
import { usePermissions } from "@/lib/hooks/use-permissions";

/** Guards the portal routes: redirects to /login when there's no valid
 * session, and keeps users off pages their role can't open (see constants/route-access.ts). */
export const AuthGate = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { data, isLoading, isError } = useCurrentUser();
  const { can } = usePermissions();
  const isAuthenticated = Boolean(data?.user);
  const isAllowed = canAccessRoute(pathname, can);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(ROUTES.LOGIN);
      return;
    }
    if (isAuthenticated && !isAllowed) {
      router.replace(ROUTES.DASHBOARD);
    }
  }, [isLoading, isAuthenticated, isAllowed, router]);

  if (isLoading || isError || !isAuthenticated || !isAllowed) {
    return <FullPageSpinner />;
  }

  return children;
};
