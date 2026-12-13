import type { Gender } from "@/lib/domain";
import { apiFetch, type PageQuery, type PagedResult } from "./client";

export type Employee = {
  id: string;
  epfNo: string;
  serviceNo: string;
  name: string;
  nic: string;
  /** ISO timestamp at UTC midnight of the appointment date. */
  appointDate: string;
  address: string | null;
  mobileNumber: string | null;
  gender: Gender;
  /** An EMPLOYEE_TYPES code (e.g. "CLEANER"), or null if not set - show its name via useEmployeeTypeOptions().nameFor. */
  employeeType: string | null;
  branchId: string;
  branch: { id: string; name: string; city: string };
  createdAt: string;
  updatedAt: string;
};

export type EmployeeInput = {
  epfNo: string;
  serviceNo: string;
  name: string;
  nic: string;
  /** YYYY-MM-DD */
  appointDate: string;
  address?: string | null;
  mobileNumber?: string | null;
  gender: Gender;
  /** An employee type code from `listEmployeeTypes()`; "" or null clears it. */
  employeeType?: string | null;
  branchId: string;
};

export type EmployeeSortField = "name" | "epfNo" | "serviceNo" | "appointDate" | "createdAt";

export type EmployeeListQuery = PageQuery & {
  branchId?: string;
  gender?: Gender;
  employeeType?: string;
  sortBy?: EmployeeSortField;
  sortOrder?: "asc" | "desc";
};

export const listEmployees = (query: EmployeeListQuery = {}) =>
  apiFetch<PagedResult<Employee>>("/employees", { query });

/** An employee type from the EMPLOYEE_TYPES system config: `code` is stored, `name` is shown. */
export type EmployeeTypeOption = { code: string; name: string };

/** The configured employee types, for dropdowns. */
export const listEmployeeTypes = () =>
  apiFetch<{ types: EmployeeTypeOption[] }>("/employees/types").then((res) => res.types);

export const createEmployee = (input: EmployeeInput) =>
  apiFetch<{ employee: Employee }>("/employees", { method: "POST", body: input }).then(
    (res) => res.employee,
  );

/** Sending `branchId` moves the employee to that branch. */
export const updateEmployee = (id: string, input: Partial<EmployeeInput>) =>
  apiFetch<{ employee: Employee }>(`/employees/${id}`, { method: "PATCH", body: input }).then(
    (res) => res.employee,
  );

export const deleteEmployee = (id: string) =>
  apiFetch<{ ok: true }>(`/employees/${id}`, { method: "DELETE" });
