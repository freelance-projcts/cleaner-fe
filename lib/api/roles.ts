import type { PermissionKey } from "@/constants/permissions";
import { apiFetch } from "./client";

export type Role = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  isSuperAdmin: boolean;
  /** Seeded role - can't be deleted. */
  isSystem: boolean;
  userCount: number;
  permissions: PermissionKey[];
  createdAt: string;
  updatedAt: string;
};

export type PermissionInfo = {
  key: PermissionKey;
  name: string;
  description: string;
};

export type PermissionModule = {
  module: string;
  permissions: PermissionInfo[];
};

export type RoleCreateInput = {
  code: string;
  name: string;
  description?: string | null;
  permissionKeys?: PermissionKey[];
};

export type RoleUpdateInput = { name?: string; description?: string | null };

export const listRoles = (search?: string) =>
  apiFetch<{ roles: Role[] }>("/roles", { query: { search } }).then((res) => res.roles);

/** Every permission that can be granted, grouped by module. */
export const listPermissionModules = () =>
  apiFetch<{ modules: PermissionModule[] }>("/permissions").then((res) => res.modules);

export const createRole = (input: RoleCreateInput) =>
  apiFetch<{ role: Role }>("/roles", { method: "POST", body: input }).then((res) => res.role);

export const updateRole = (id: string, input: RoleUpdateInput) =>
  apiFetch<{ role: Role }>(`/roles/${id}`, { method: "PATCH", body: input }).then((res) => res.role);

export const deleteRole = (id: string) => apiFetch<{ ok: true }>(`/roles/${id}`, { method: "DELETE" });

/** Replace the role's whole permission set - applies to its users on their next request. */
export const setRolePermissions = (id: string, permissionKeys: PermissionKey[]) =>
  apiFetch<{ role: Role }>(`/roles/${id}/permissions`, {
    method: "PUT",
    body: { permissionKeys },
  }).then((res) => res.role);
