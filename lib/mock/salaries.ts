// MOCK DATA - the salary API does not exist yet in cleaner-be.
// Replace this file with lib/api/salaries.ts (+ React Query hooks) once the
// backend endpoints are ready; the types below are a suggested contract.

export type SalaryBranch = {
  id: string;
  name: string;
  city: string;
};

export type SalaryEmployee = {
  id: string;
  epfNo: string;
  serviceNo: string;
  name: string;
  designation: string;
  branchId: string;
};

/** What the user enters for one employee for one month. */
export type SalaryInput = {
  workedDays: number;
  /** Poya days worked - paid at POYA_DAY_MULTIPLIER x the daily basic salary. */
  poyaDays: number;
  /** Extra poya days - paid at EXTRA_POYA_DAY_MULTIPLIER x the daily basic salary, included in gross (EPF applies). */
  extraPoyaDays: number;
  /** Sundays worked - paid at SUNDAY_MULTIPLIER x the daily basic salary. */
  sundayDays: number;
  /** Leave days the employee worked anyway - paid at LEAVE_DAY_MULTIPLIER x the daily basic salary. */
  leaveDays: number;
  /** Mercantile holidays worked - paid at basic salary per day, included in gross (EPF applies). */
  mercantileDays: number;
  /** Company holidays - paid at basic salary per day, included in gross (EPF applies). */
  companyHolidayDays: number;
  /** Deep cleaning days - paid at DEEP_CLEANING_MULTIPLIER x the daily basic salary - added after EPF. */
  deepCleaningDays: number;
  /** Night shifts worked - paid at basic / NIGHT_SHIFT_DIVISOR per day, included in gross (EPF applies). */
  nightShiftDays: number;
  /** Fixed incentive amount (Rs.) - added after EPF. */
  incentive: number;
  /** Allowance, arrears and bypart amounts (Rs.) - added after EPF. */
  allowance: number;
  arrears: number;
  bypart: number;
  /** Deductions (Rs.), taken off at the end. */
  welfareDeduction: number;
  advanceDeduction: number;
  shanthaStoresDeduction: number;
  singerDeduction: number;
  /** OT1 hours - paid at basic / 8 x 1.5 per hour. */
  ot1Hours: number;
  /** OT2 hours - paid at basic / 8 x 2 per hour. */
  ot2Hours: number;
};

export type SalaryRecord = SalaryInput & {
  employeeId: string;
  /** "YYYY-MM" */
  period: string;
  /** BASIC_SALARY (per day) at the time the salary was saved, so later config changes don't rewrite past months. */
  dailyRate: number;
  updatedAt: string;
};

export const POYA_DAY_MULTIPLIER = 0.5;
export const EXTRA_POYA_DAY_MULTIPLIER = 1.5;
export const SUNDAY_MULTIPLIER = 1.5;
export const LEAVE_DAY_MULTIPLIER = 1;
export const EPF_EMPLOYEE_RATE = 0.08;
/** Paid by the company on top of salary - shown for information, NOT added to net salary. */
export const EPF_EMPLOYER_RATE = 0.12;
export const ETF_EMPLOYER_RATE = 0.03;
/** Basic salary is per day; an hourly rate is basic / HOURS_PER_DAY. */
export const HOURS_PER_DAY = 8;
export const OT1_MULTIPLIER = 1.5;
export const OT2_MULTIPLIER = 2;
/** Night shift pay per day = basic / 2. */
export const NIGHT_SHIFT_DIVISOR = 2;
export const DEEP_CLEANING_MULTIPLIER = 2.5;

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Gross   = (basic x worked days) + 0.5 x basic x poya days + 1.5 x basic x extra poya days + 1.5 x basic x Sundays + (basic x mercantile holidays)
 *         + (basic x company holidays)
 *         + (basic / 2 x night shift days)
 * EPF     = 8% of gross.
 * After EPF, add: worked leave days (basic x days), deep cleaning days (basic x 2.5), OT1 (basic / 8 x 1.5 per hour),
 *                 OT2 (basic / 8 x 2 per hour), incentive, allowance, arrears and bypart.
 * Net     = gross - EPF + leave pay + deep cleaning pay + OT pay + incentive + allowance + arrears + bypart - (welfare + advance + Shantha Stores + Singer deductions).
 * Employer EPF 12% and ETF 3% of gross are returned for display only (not added to salary).
 * Basic salary is per day, from System Configs (BASIC_SALARY).
 */
export const calculateSalary = (dailyRate: number, days: SalaryInput) => {
  const normalPay = round2(dailyRate * days.workedDays);
  const poyaRate = round2(dailyRate * POYA_DAY_MULTIPLIER);
  const poyaPay = round2(poyaRate * days.poyaDays);
  const extraPoyaRate = round2(dailyRate * EXTRA_POYA_DAY_MULTIPLIER);
  const extraPoyaPay = round2(extraPoyaRate * days.extraPoyaDays);
  const sundayRate = round2(dailyRate * SUNDAY_MULTIPLIER);
  const sundayPay = round2(sundayRate * days.sundayDays);
  const leaveRate = round2(dailyRate * LEAVE_DAY_MULTIPLIER);
  const leavePay = round2(leaveRate * days.leaveDays);
  const mercantileRate = round2(dailyRate);
  const mercantilePay = round2(mercantileRate * days.mercantileDays);
  const companyHolidayRate = round2(dailyRate);
  const companyHolidayPay = round2(companyHolidayRate * days.companyHolidayDays);
  const deepCleaningRate = round2(dailyRate * DEEP_CLEANING_MULTIPLIER);
  const deepCleaningPay = round2(deepCleaningRate * days.deepCleaningDays);
  const nightShiftRate = round2(dailyRate / NIGHT_SHIFT_DIVISOR);
  const nightShiftPay = round2(nightShiftRate * days.nightShiftDays);
  const ot1Rate = round2((dailyRate / HOURS_PER_DAY) * OT1_MULTIPLIER);
  const ot1Pay = round2(ot1Rate * days.ot1Hours);
  const ot2Rate = round2((dailyRate / HOURS_PER_DAY) * OT2_MULTIPLIER);
  const ot2Pay = round2(ot2Rate * days.ot2Hours);
  const dayPay = round2(normalPay + poyaPay + extraPoyaPay + sundayPay + mercantilePay + companyHolidayPay + nightShiftPay);
  const epf = round2(dayPay * EPF_EMPLOYEE_RATE);
  const afterEpf = round2(dayPay - epf);
  return {
    normalPay,
    poyaRate,
    poyaPay,
    extraPoyaRate,
    extraPoyaPay,
    sundayRate,
    sundayPay,
    leaveRate,
    leavePay,
    mercantileRate,
    mercantilePay,
    companyHolidayRate,
    companyHolidayPay,
    deepCleaningRate,
    deepCleaningPay,
    nightShiftRate,
    nightShiftPay,
    incentive: days.incentive,
    allowance: days.allowance,
    arrears: days.arrears,
    bypart: days.bypart,
    ot1Rate,
    ot1Pay,
    ot2Rate,
    ot2Pay,
    dayPay,
    epf,
    afterEpf,
    epfEmployer: round2(dayPay * EPF_EMPLOYER_RATE),
    etfEmployer: round2(dayPay * ETF_EMPLOYER_RATE),
    totalBeforeDeductions: round2(afterEpf + leavePay + deepCleaningPay + ot1Pay + ot2Pay + days.incentive + days.allowance + days.arrears + days.bypart),
    totalDeductions: round2(days.welfareDeduction + days.advanceDeduction + days.shanthaStoresDeduction + days.singerDeduction),
    netSalary: round2(
      afterEpf + leavePay + deepCleaningPay + ot1Pay + ot2Pay + days.incentive + days.allowance + days.arrears + days.bypart - days.welfareDeduction - days.advanceDeduction - days.shanthaStoresDeduction - days.singerDeduction
    ),
  };
};

export const MOCK_BRANCHES: SalaryBranch[] = [
  { id: "b-colombo", name: "Colombo Head Office", city: "Colombo" },
  { id: "b-kandy", name: "Kandy Branch", city: "Kandy" },
  { id: "b-galle", name: "Galle Branch", city: "Galle" },
  { id: "b-negombo", name: "Negombo Branch", city: "Negombo" },
];

const FIRST = ["Nimal", "Kamala", "Sunil", "Dilani", "Ruwan", "Chathura", "Sanduni", "Kasun", "Ishara", "Tharindu", "Nadeesha", "Pradeep", "Malini", "Asanka", "Hiruni", "Lahiru", "Shanika", "Dinesh", "Anusha", "Mahesh"];
const LAST = ["Perera", "Fernando", "Silva", "Jayasinghe", "Bandara", "Wickramasinghe", "Dissanayake", "Rajapaksha", "Gunawardena", "Herath"];
const DESIGNATIONS = ["Cleaner", "Cleaner", "Cleaner", "Senior Cleaner", "Supervisor"];

export const MOCK_EMPLOYEES: SalaryEmployee[] = FIRST.map((first, i) => {
  const n = String(i + 1).padStart(3, "0");
  return {
    id: `e-${n}`,
    epfNo: `EPF-${n}`,
    serviceNo: `SRV-${n}`,
    name: `${first} ${LAST[i % LAST.length]}`,
    designation: DESIGNATIONS[i % DESIGNATIONS.length],
    branchId: MOCK_BRANCHES[i % MOCK_BRANCHES.length].id,
  };
});

/** Seed some months so the table isn't empty: roughly 2/3 of staff have salary added. */
export const buildMockSalaries = (period: string, dailyRate: number): SalaryRecord[] =>
  MOCK_EMPLOYEES.filter((_, i) => i % 3 !== 2).map((e, i) => ({
    employeeId: e.id,
    period,
    workedDays: 20 + (i % 7),
    poyaDays: i % 3 === 0 ? 1 : 0,
    extraPoyaDays: i % 5 === 2 ? 1 : 0,
    sundayDays: i % 4,
    leaveDays: i % 5 === 0 ? 1 : 0,
    mercantileDays: i % 4 === 1 ? 1 : 0,
    companyHolidayDays: i % 3 === 2 ? 1 : 0,
    deepCleaningDays: i % 4 === 3 ? 2 : 0,
    nightShiftDays: i % 3 === 1 ? 4 : 0,
    incentive: i % 3 === 0 ? 2500 : 0,
    allowance: i % 2 === 0 ? 1000 : 0,
    arrears: i % 6 === 1 ? 3000 : 0,
    bypart: i % 4 === 2 ? 1200 : 0,
    welfareDeduction: 200,
    advanceDeduction: i % 4 === 0 ? 5000 : 0,
    shanthaStoresDeduction: i % 3 === 2 ? 1500 : 0,
    singerDeduction: i % 5 === 1 ? 2000 : 0,
    ot1Hours: (i * 4) % 20,
    ot2Hours: i % 2 === 0 ? 4 : 0,
    dailyRate,
    updatedAt: new Date().toISOString(),
  }));

export const formatLKR = (n: number) =>
  `Rs. ${n.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
