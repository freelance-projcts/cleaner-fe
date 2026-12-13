import type { SalaryCalculation, SalaryInput, SalaryRules } from "@/lib/salary";
import { apiFetch } from "./client";

export type SalaryStatus = "DRAFT" | "COMPLETED";

export type Salary = SalaryInput & {
  id: string;
  employeeId: string;
  /** "YYYY-MM" */
  period: string;
  status: SalaryStatus;
  /** Snapshots taken when saved - a completed salary is always shown (and overridden) with these. */
  /** EMPLOYEE_TYPES code. */
  employeeType: string;
  dailyRate: number;
  rules: SalaryRules;
  grossPay: number;
  epf: number;
  totalEarnings: number;
  totalDeductions: number;
  netSalary: number;
  epfEmployer: number;
  etfEmployer: number;
  completedAt: string | null;
  completedBy: { id: string; name: string } | null;
  updatedBy: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
};

export type SalaryEmployee = {
  id: string;
  epfNo: string;
  serviceNo: string;
  name: string;
  employeeType: string | null;
  branchId: string;
};

export type SalaryRow = { employee: SalaryEmployee; salary: Salary | null };

export type SalarySettings = {
  /** null when the SALARY_RULES config is missing or invalid. */
  rules: SalaryRules | null;
  /** Every EMPLOYEE_TYPES entry with its daily basic salary (null = not set yet). */
  employeeTypes: { code: string; name: string; basicSalary: number | null }[];
  /** Anything that would make the backend refuse a save. */
  problems: string[];
};

export type BranchSalarySummary = {
  branch: { id: string; name: string; city: string };
  employees: number;
  drafts: number;
  completed: number;
  totalNet: number;
};

/** What PUT /salaries/:employeeId/:period expects: inputs, the rate used and every calculated amount. */
export type SalarySaveInput = SalaryInput & {
  status: SalaryStatus;
  dailyRate: number;
  calculation: SalaryCalculation;
};

export const getSalarySettings = () => apiFetch<SalarySettings>("/salaries/settings");

export const getSalarySummary = (period: string) =>
  apiFetch<{ period: string; items: BranchSalarySummary[] }>("/salaries/summary", { query: { period } }).then(
    (res) => res.items,
  );

export const listBranchSalaries = (period: string, branchId: string) =>
  apiFetch<{ period: string; items: SalaryRow[] }>("/salaries", { query: { period, branchId } }).then(
    (res) => res.items,
  );

export const saveSalary = (employeeId: string, period: string, input: SalarySaveInput) =>
  apiFetch<{ salary: Salary }>(`/salaries/${employeeId}/${period}`, { method: "PUT", body: input }).then(
    (res) => res.salary,
  );
