import { useQuery } from "@tanstack/react-query";

import { getProfile } from "@/lib/api/auth";
import { QUERY_KEYS } from "@/lib/query-keys";

export const CURRENT_USER_QUERY_KEY = QUERY_KEYS.currentUser;

/** The signed-in user and their permission keys, or an error when signed out. */
export const useCurrentUser = () =>
  useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: getProfile,
    retry: false,
  });
