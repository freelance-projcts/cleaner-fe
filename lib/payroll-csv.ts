// Payroll register as CSV: one row per employee with every salary input and
// calculated amount, a totals row, and a title block - opens in Excel.

import type { Salary } from "@/lib/api/salaries";
import { calculateSalary } from "@/lib/salary";

export type PayrollRow = {
  employee: { epfNo: string; serviceNo: string; name: string };
  employeeTypeName: string | null;
  record: Salary;
};

type Calc = ReturnType<typeof calculateSalary>;

type Column = {
  /** Column heading. */
  title: string;
  /** "text" columns are left as they are; "count" and "money" are numbers, and "money" is totalled. */
  kind: "text" | "count" | "money";
  value: (row: PayrollRow, s: Calc) => string | number;
  /** Leave the column out when no employee in the export has an amount in it. */
  hideWhenEmpty?: boolean;
};

const COLUMNS: Column[] = [
  { title: "EPF No", kind: "text", value: (r) => r.employee.epfNo },
  { title: "Service No", kind: "text", value: (r) => r.employee.serviceNo },
  { title: "Name", kind: "text", value: (r) => r.employee.name },
  { title: "Employee type", kind: "text", value: (r) => r.employeeTypeName ?? r.record.employeeType },
  { title: "Status", kind: "text", value: (r) => (r.record.status === "COMPLETED" ? "Completed" : "Draft") },
  { title: "Basic salary per day", kind: "money", value: (r) => r.record.dailyRate },
  { title: "Worked days", kind: "count", value: (r) => r.record.workedDays },
  { title: "Basic pay", kind: "money", value: (_, s) => s.normalPay },
  { title: "Worked poya days", kind: "count", value: (r) => r.record.poyaDays },
  { title: "Poya pay", kind: "money", value: (_, s) => s.poyaPay },
  { title: "Extra poya days", kind: "count", value: (r) => r.record.extraPoyaDays },
  { title: "Extra poya pay", kind: "money", value: (_, s) => s.extraPoyaPay },
  { title: "Worked Sundays", kind: "count", value: (r) => r.record.sundayDays },
  { title: "Sunday pay", kind: "money", value: (_, s) => s.sundayPay },
  { title: "Worked mercantile holidays", kind: "count", value: (r) => r.record.mercantileDays },
  { title: "Mercantile holiday pay", kind: "money", value: (_, s) => s.mercantilePay },
  { title: "Company holidays", kind: "count", value: (r) => r.record.companyHolidayDays },
  { title: "Company holiday pay", kind: "money", value: (_, s) => s.companyHolidayPay },
  { title: "Night shift days", kind: "count", value: (r) => r.record.nightShiftDays },
  { title: "Night shift pay", kind: "money", value: (_, s) => s.nightShiftPay },
  { title: "Gross salary", kind: "money", value: (_, s) => s.dayPay },
  { title: "EPF employee", kind: "money", value: (_, s) => s.epf },
  { title: "Salary after EPF", kind: "money", value: (_, s) => s.afterEpf },
  { title: "Worked leave days", kind: "count", value: (r) => r.record.leaveDays },
  { title: "Leave pay", kind: "money", value: (_, s) => s.leavePay },
  { title: "OT1 hours", kind: "count", value: (r) => r.record.ot1Hours },
  { title: "OT1 pay", kind: "money", value: (_, s) => s.ot1Pay },
  { title: "OT2 hours", kind: "count", value: (r) => r.record.ot2Hours },
  { title: "OT2 pay", kind: "money", value: (_, s) => s.ot2Pay },
  { title: "Incentive", kind: "money", value: (r) => r.record.incentive },
  { title: "Allowance", kind: "money", value: (r) => r.record.allowance },
  { title: "Arrears", kind: "money", value: (r) => r.record.arrears },
  { title: "Bypart", kind: "money", value: (r) => r.record.bypart },
  { title: "Total earnings", kind: "money", value: (_, s) => s.totalBeforeDeductions },
  { title: "Welfare", kind: "money", value: (r) => r.record.welfareDeduction },
  { title: "Advance", kind: "money", value: (r) => r.record.advanceDeduction },
  { title: "Shantha Stores", kind: "money", value: (r) => r.record.shanthaStoresDeduction, hideWhenEmpty: true },
  { title: "Singer", kind: "money", value: (r) => r.record.singerDeduction, hideWhenEmpty: true },
  { title: "Other deduction", kind: "money", value: (r) => r.record.otherDeduction ?? 0 },
  { title: "Total deductions", kind: "money", value: (_, s) => s.totalDeductions },
  { title: "Net salary", kind: "money", value: (_, s) => s.netSalary },
  { title: "Employer EPF", kind: "money", value: (_, s) => s.epfEmployer },
  { title: "Employer ETF", kind: "money", value: (_, s) => s.etfEmployer },
];

/**
 * The salary as the payroll shows it: without deep cleaning. Deep cleaning pay
 * is added after EPF, so gross, EPF and employer EPF/ETF are unchanged; only
 * total earnings and net salary drop by the deep cleaning pay. (The app, pay
 * sheets and saved salaries still include it.)
 */
const payrollCalc = (record: Salary): Calc => {
  const s = calculateSalary(record.dailyRate, record.rules, record);
  const round2 = (n: number) => Math.round(n * 100) / 100;
  return {
    ...s,
    totalBeforeDeductions: round2(s.totalBeforeDeductions - s.deepCleaningPay),
    netSalary: round2(s.netSalary - s.deepCleaningPay),
  };
};

/** Quotes a CSV field when it needs it. */
const field = (v: string | number) => {
  const text = String(v);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/**
 * Keeps leading zeros (e.g. EPF No "00004"), which Excel would otherwise drop
 * by reading the value as a number.
 */
const keepAsText = (v: string) => (/^0\d+$/.test(v) ? `="${v}"` : v);

const money = (n: number) => (Math.round(n * 100) / 100).toFixed(2);

export const buildPayrollCsv = ({
  companyName,
  branchName,
  periodLabel,
  rows,
}: {
  companyName: string;
  branchName: string;
  periodLabel: string;
  rows: PayrollRow[];
}) => {
  const calcs = rows.map((row) => payrollCalc(row.record));
  // e.g. no Shantha Stores or Singer deductions this month: drop those columns.
  const columns = COLUMNS.filter(
    (c) => !c.hideWhenEmpty || rows.some((row, i) => Number(c.value(row, calcs[i])) !== 0),
  );

  const lines: (string | number)[][] = [
    [companyName],
    [`Payroll - ${periodLabel}`],
    [`Branch: ${branchName}`],
    [],
    ["No", ...columns.map((c) => c.title)],
  ];

  const totals = columns.map(() => 0);
  rows.forEach((row, i) => {
    lines.push([
      i + 1,
      ...columns.map((c, ci) => {
        const v = c.value(row, calcs[i]);
        if (c.kind === "money") {
          totals[ci] += Number(v);
          return money(Number(v));
        }
        return typeof v === "string" ? keepAsText(v) : v;
      }),
    ]);
  });

  lines.push([
    "",
    ...columns.map((c, ci) => (ci === 0 ? "Total" : c.kind === "money" ? money(totals[ci]) : "")),
  ]);

  return lines.map((cells) => cells.map(field).join(",")).join("\r\n");
};

/** Saves text as a CSV file. The byte-order mark makes Excel read Sinhala correctly. */
export const downloadCsv = (csv: string, fileName: string) => {
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
