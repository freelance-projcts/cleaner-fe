import type { PermissionKey } from "@/constants/permissions";
import { apiFetch } from "./client";
import { clearStoredToken, setStoredToken } from "./token";

export type RoleSummary = {
  id: string;
  code: string;
  name: string;
  isSuperAdmin: boolean;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  mobileNumber: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  role: RoleSummary;
};

/** GET /api/profile: the signed-in user plus their effective permission keys. */
export type ProfileResponse = {
  user: AuthUser;
  permissions: PermissionKey[];
};

export type LoginInput = { email: string; password: string };

type LoginResponse = ProfileResponse & { token: string };

export type ProfileUpdateInput = { name?: string; mobileNumber?: string | null };

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export const login = (input: LoginInput) =>
  apiFetch<LoginResponse>("/auth/login", { method: "POST", body: input }).then((res) => {
    setStoredToken(res.token);
    return res;
  });

export const logout = () =>
  apiFetch<{ ok: true }>("/auth/logout", { method: "POST" }).finally(() => {
    clearStoredToken();
  });

export const getProfile = () => apiFetch<ProfileResponse>("/profile");

export const updateProfile = (input: ProfileUpdateInput) =>
  apiFetch<{ user: AuthUser }>("/profile", { method: "PATCH", body: input }).then((res) => res.user);

/** Changing the password revokes every other session; the backend returns a fresh token for this one. */
export const changePassword = (input: ChangePasswordInput) =>
  apiFetch<{ ok: true; token: string }>("/profile/change-password", {
    method: "POST",
    body: input,
  }).then((res) => {
    setStoredToken(res.token);
    return res;
  });
