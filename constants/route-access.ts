import ROUTES from "./routes";
import { PERMISSIONS, type PermissionKey } from "./permissions";

// Single source of truth for which permission each portal route needs - read
// by both the sidebar (to hide links) and AuthGate (to actually enforce it).
// "all" = any signed-in user. The backend re-checks every API call, so this
// only controls what the UI shows.
const ACCESS: [route: string, access: PermissionKey | "all"][] = [
  [ROUTES.DASHBOARD, "all"],
  [ROUTES.EMPLOYEES, PERMISSIONS.EMPLOYEES_VIEW],
  [ROUTES.BRANCHES, PERMISSIONS.BRANCHES_VIEW],
  // TODO: switch to a salaries.view permission once the backend adds one.
  [ROUTES.SALARIES, PERMISSIONS.EMPLOYEES_VIEW],
  [ROUTES.USERS, PERMISSIONS.USERS_VIEW],
  [ROUTES.ROLES, PERMISSIONS.ROLES_VIEW],
  [ROUTES.SYSTEM_CONFIGS, PERMISSIONS.SYSTEM_CONFIGS_VIEW],
  [ROUTES.PROFILE, "all"],
];

export const canAccessRoute = (pathname: string, can: (key: PermissionKey) => boolean): boolean => {
  const entry = ACCESS.find(([route]) => pathname.startsWith(route));
  if (!entry) return true;
  return entry[1] === "all" || can(entry[1]);
};
