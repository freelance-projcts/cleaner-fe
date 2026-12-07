import type { AuthUser } from "./auth";
import { apiFetch, type PageQuery, type PagedResult } from "./client";

export type User = AuthUser;

export type UserCreateInput = {
  name: string;
  email: string;
  mobileNumber?: string | null;
  password: string;
  roleId: string;
  isActive?: boolean;
};

export type UserUpdateInput = Partial<Omit<UserCreateInput, "password">>;

export type UserListQuery = PageQuery & {
  roleId?: string;
  isActive?: boolean;
};

export const listUsers = (query: UserListQuery = {}) =>
  apiFetch<PagedResult<User>>("/users", { query });

export const createUser = (input: UserCreateInput) =>
  apiFetch<{ user: User }>("/users", { method: "POST", body: input }).then((res) => res.user);

export const updateUser = (id: string, input: UserUpdateInput) =>
  apiFetch<{ user: User }>(`/users/${id}`, { method: "PATCH", body: input }).then((res) => res.user);

export const deleteUser = (id: string) => apiFetch<{ ok: true }>(`/users/${id}`, { method: "DELETE" });

/** Sets another user's password and signs them out everywhere. */
export const resetUserPassword = (id: string, newPassword: string) =>
  apiFetch<{ ok: true }>(`/users/${id}/reset-password`, { method: "POST", body: { newPassword } });
