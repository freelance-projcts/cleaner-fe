import { apiFetch, type PageQuery, type PagedResult } from "./client";

export type Branch = {
  id: string;
  name: string;
  address: string;
  city: string;
  contactNumber: string | null;
  email: string | null;
  employeeCount: number;
  createdAt: string;
  updatedAt: string;
};

export type BranchInput = {
  name: string;
  address: string;
  city: string;
  contactNumber?: string | null;
  email?: string | null;
};

export type BranchListQuery = PageQuery & { city?: string };

export const listBranches = (query: BranchListQuery = {}) =>
  apiFetch<PagedResult<Branch>>("/branches", { query });

/** Every branch in one response - for dropdowns and the dashboard. */
export const listAllBranches = () =>
  apiFetch<PagedResult<Branch>>("/branches", { query: { all: true } }).then((res) => res.items);

export const createBranch = (input: BranchInput) =>
  apiFetch<{ branch: Branch }>("/branches", { method: "POST", body: input }).then((res) => res.branch);

export const updateBranch = (id: string, input: Partial<BranchInput>) =>
  apiFetch<{ branch: Branch }>(`/branches/${id}`, { method: "PATCH", body: input }).then(
    (res) => res.branch,
  );

export const deleteBranch = (id: string) =>
  apiFetch<{ ok: true }>(`/branches/${id}`, { method: "DELETE" });
