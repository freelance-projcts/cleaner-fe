// Mirrors the permission catalog in cleaner-be (src/lib/permissions.ts).
// The backend enforces every key; the frontend only uses them to decide what
// to show (menus, pages, buttons). Keep the two lists in sync.

export const PERMISSIONS = {
  USERS_VIEW: "users.view",
  USERS_CREATE: "users.create",
  USERS_UPDATE: "users.update",
  USERS_DELETE: "users.delete",

  ROLES_VIEW: "roles.view",
  ROLES_CREATE: "roles.create",
  ROLES_UPDATE: "roles.update",
  ROLES_DELETE: "roles.delete",
  ROLES_ASSIGN_PERMISSIONS: "roles.assign_permissions",

  EMPLOYEES_VIEW: "employees.view",
  EMPLOYEES_CREATE: "employees.create",
  EMPLOYEES_UPDATE: "employees.update",
  EMPLOYEES_DELETE: "employees.delete",

  BRANCHES_VIEW: "branches.view",
  BRANCHES_CREATE: "branches.create",
  BRANCHES_UPDATE: "branches.update",
  BRANCHES_DELETE: "branches.delete",

  SALARIES_VIEW: "salaries.view",
  SALARIES_SAVE: "salaries.save",

  SYSTEM_CONFIGS_VIEW: "system_configs.view",
  SYSTEM_CONFIGS_CREATE: "system_configs.create",
  SYSTEM_CONFIGS_UPDATE: "system_configs.update",
  SYSTEM_CONFIGS_DELETE: "system_configs.delete",
} as const;

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/** Human labels for the permission modules returned by GET /api/permissions. */
export const MODULE_LABELS: Record<string, string> = {
  users: "Users",
  roles: "Roles & Permissions",
  employees: "Employees",
  branches: "Branches",
  salaries: "Salaries",
  system_configs: "System Configs",
};
