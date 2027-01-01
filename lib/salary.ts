// Salary calculation shown live in the salary form.
//
// MUST stay step-for-step identical to cleaner-be src/lib/salary-calc.ts
// (same order of operations and rounding): the backend recalculates every
// salary and refuses to save it unless every amount sent here matches.
// Every constant comes from System Configs (SALARY_RULES, DAILY_SALARY_RATES)
// via GET /api/salaries/settings - nothing is hard-coded.

/** Multipliers and rates from the SALARY_RULES system config. */
export type SalaryRules = {
  poyaDayMultiplier: number;
  extraPoyaDayMultiplier: number;
  sundayMultiplier: number;
  leaveDayMultiplier: number;
  mercantileDayMultiplier: number;
  companyHolidayMultiplier: number;
  deepCleaningMultiplier: number;
  /** Night shift pay per day = basic / nightShiftDivisor. */
  nightShiftDivisor: number;
  /** Hourly rate (for OT) = basic / hoursPerDay. */
  hoursPerDay: number;
  ot1Multiplier: number;
  ot2Multiplier: number;
  /** Fractions: 0.08 = 8%. */
  epfEmployeeRate: number;
  epfEmployerRate: number;
  etfEmployerRate: number;
};

/** What the user enters for one employee for one month. */
export type SalaryInput = {
  workedDays: number;
  poyaDays: number;
  extraPoyaDays: number;
  sundayDays: number;
  /** Leave days the employee worked anyway - added after EPF. */
  leaveDays: number;
  mercantileDays: number;
  companyHolidayDays: number;
  /** Added after EPF. */
  deepCleaningDays: number;
  nightShiftDays: number;
  ot1Hours: number;
  ot2Hours: number;
  /** Fixed amounts (Rs.) added after EPF. */
  incentive: number;
  allowance: number;
  arrears: number;
  bypart: number;
  /** Deductions (Rs.), taken off at the end. */
  welfareDeduction: number;
  advanceDeduction: number;
  /** Late arrival deduction. */
  lateDeduction: number;
  singerDeduction: number;
  otherDeduction: number;
};

export const EMPTY_SALARY_INPUT: Omit<SalaryInput, "workedDays"> = {
  poyaDays: 0,
  extraPoyaDays: 0,
  sundayDays: 0,
  leaveDays: 0,
  mercantileDays: 0,
  companyHolidayDays: 0,
  deepCleaningDays: 0,
  nightShiftDays: 0,
  ot1Hours: 0,
  ot2Hours: 0,
  incentive: 0,
  allowance: 0,
  arrears: 0,
  bypart: 0,
  welfareDeduction: 0,
  advanceDeduction: 0,
  lateDeduction: 0,
  singerDeduction: 0,
  otherDeduction: 0,
};

export const SALARY_INPUT_KEYS = ["workedDays", ...Object.keys(EMPTY_SALARY_INPUT)] as (keyof SalaryInput)[];

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Gross    = basic x worked days + poya, extra poya, Sunday, mercantile, company holiday and night shift pay
 * EPF      = epfEmployeeRate x gross
 * Earnings = gross - EPF + leave pay + deep cleaning pay + OT1 + OT2 + incentive + allowance + arrears + bypart
 * Net      = earnings - (welfare + advance + Late + Singer + Other)
 * Employer EPF/ETF are shown for information only (not added to salary).
 */
export const calculateSalary = (dailyRate: number, r: SalaryRules, d: SalaryInput) => {
  const normalPay = round2(dailyRate * d.workedDays);
  const poyaRate = round2(dailyRate * r.poyaDayMultiplier);
  const poyaPay = round2(poyaRate * d.poyaDays);
  const extraPoyaRate = round2(dailyRate * r.extraPoyaDayMultiplier);
  const extraPoyaPay = round2(extraPoyaRate * d.extraPoyaDays);
  const sundayRate = round2(dailyRate * r.sundayMultiplier);
  const sundayPay = round2(sundayRate * d.sundayDays);
  const leaveRate = round2(dailyRate * r.leaveDayMultiplier);
  const leavePay = round2(leaveRate * d.leaveDays);
  const mercantileRate = round2(dailyRate * r.mercantileDayMultiplier);
  const mercantilePay = round2(mercantileRate * d.mercantileDays);
  const companyHolidayRate = round2(dailyRate * r.companyHolidayMultiplier);
  const companyHolidayPay = round2(companyHolidayRate * d.companyHolidayDays);
  const deepCleaningRate = round2(dailyRate * r.deepCleaningMultiplier);
  const deepCleaningPay = round2(deepCleaningRate * d.deepCleaningDays);
  const nightShiftRate = round2(dailyRate / r.nightShiftDivisor);
  const nightShiftPay = round2(nightShiftRate * d.nightShiftDays);
  const ot1Rate = round2((dailyRate / r.hoursPerDay) * r.ot1Multiplier);
  const ot1Pay = round2(ot1Rate * d.ot1Hours);
  const ot2Rate = round2((dailyRate / r.hoursPerDay) * r.ot2Multiplier);
  const ot2Pay = round2(ot2Rate * d.ot2Hours);
  const dayPay = round2(normalPay + poyaPay + extraPoyaPay + sundayPay + mercantilePay + companyHolidayPay + nightShiftPay);
  const epf = round2(dayPay * r.epfEmployeeRate);
  const afterEpf = round2(dayPay - epf);
  // Summed strictly left to right, exactly like the backend.
  const totalBeforeDeductions = round2(
    afterEpf + leavePay + deepCleaningPay + ot1Pay + ot2Pay + d.incentive + d.allowance + d.arrears + d.bypart,
  );
  const totalDeductions = round2(d.welfareDeduction + d.advanceDeduction + d.lateDeduction + d.singerDeduction + d.otherDeduction);
  const netSalary = round2(
    afterEpf + leavePay + deepCleaningPay + ot1Pay + ot2Pay + d.incentive + d.allowance + d.arrears + d.bypart -
      d.welfareDeduction - d.advanceDeduction - d.lateDeduction - d.singerDeduction - d.otherDeduction,
  );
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
    ot1Rate,
    ot1Pay,
    ot2Rate,
    ot2Pay,
    dayPay,
    epf,
    afterEpf,
    epfEmployer: round2(dayPay * r.epfEmployerRate),
    etfEmployer: round2(dayPay * r.etfEmployerRate),
    totalBeforeDeductions,
    totalDeductions,
    netSalary,
  };
};

export type SalaryCalculation = ReturnType<typeof calculateSalary>;

/**
 * The salary as the pay sheet and payroll show it (for audit): without deep
 * cleaning. Deep cleaning pay is added after EPF, so gross, EPF and employer
 * EPF/ETF are unchanged; only total earnings and net salary drop by it.
 * The form, salary details and saved salaries still include it.
 */
export const withoutDeepCleaning = (s: SalaryCalculation): SalaryCalculation => ({
  ...s,
  totalBeforeDeductions: round2(s.totalBeforeDeductions - s.deepCleaningPay),
  netSalary: round2(s.netSalary - s.deepCleaningPay),
});

/** "× 1.5", "÷ 2" style labels for the rules, e.g. mult(1.5) -> "1.5". */
export const fmtNum = (n: number) => String(Number(n.toFixed(4)));
/** 0.08 -> "8%". */
export const fmtPct = (n: number) => `${fmtNum(n * 100)}%`;

export const formatLKR = (n: number) =>
  `Rs. ${n.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
