import type { ConfigValueType } from "@/lib/domain";
import { apiFetch, type PageQuery, type PagedResult } from "./client";

export type SystemConfig = {
  id: string;
  key: string;
  displayName: string;
  /** Always stored as text. */
  value: string;
  valueType: ConfigValueType;
  /** `value` parsed to `valueType` by the backend. */
  typedValue: unknown;
  description: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SystemConfigCreateInput = {
  key: string;
  displayName: string;
  value: string | number | boolean;
  valueType: ConfigValueType;
  description?: string | null;
};

/** The key is immutable once created. */
export type SystemConfigUpdateInput = Partial<Omit<SystemConfigCreateInput, "key">>;

export type SystemConfigListQuery = PageQuery & { valueType?: ConfigValueType };

export const listSystemConfigs = (query: SystemConfigListQuery = {}) =>
  apiFetch<PagedResult<SystemConfig>>("/system-configs", { query });

export const createSystemConfig = (input: SystemConfigCreateInput) =>
  apiFetch<{ config: SystemConfig }>("/system-configs", { method: "POST", body: input }).then(
    (res) => res.config,
  );

export const updateSystemConfig = (id: string, input: SystemConfigUpdateInput) =>
  apiFetch<{ config: SystemConfig }>(`/system-configs/${id}`, { method: "PATCH", body: input }).then(
    (res) => res.config,
  );

export const deleteSystemConfig = (id: string) =>
  apiFetch<{ ok: true }>(`/system-configs/${id}`, { method: "DELETE" });
