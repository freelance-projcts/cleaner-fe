// Root query keys. Lists are cached as [ROOT, ...filters]; invalidating the
// root refreshes every filtered variant (and every dropdown built on it).
export const QUERY_KEYS = {
  currentUser: ["current-user"],
  employees: ["employees"],
  branches: ["branches"],
  users: ["users"],
  roles: ["roles"],
  permissionModules: ["permission-modules"],
  systemConfigs: ["system-configs"],
  salaries: ["salaries"],
} as const;
