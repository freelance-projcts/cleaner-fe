"use client";

import { Alert, Button, Form, InputNumber, Modal } from "antd";
import { useEffect, useRef } from "react";

import type { Salary, SalaryEmployee, SalaryStatus } from "@/lib/api/salaries";
import {
  calculateSalary,
  EMPTY_SALARY_INPUT,
  fmtNum,
  fmtPct,
  formatLKR,
  type SalaryInput,
  type SalaryRules,
} from "@/lib/salary";

import { localizePeriod, SalaryLangToggle, type SalaryLang, useSalaryLang } from "./salary-lang";

const moneyFormatter = (v: number | string | undefined) => `${v ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const moneyParser = (v: string | undefined) => Number((v ?? "").replace(/,/g, "")) as unknown as 0;

/** Strings for this modal only (English / Sinhala). */
const TEXT = {
  en: {
    addTitle: "Add salary details",
    editTitle: "Edit salary details",
    cancel: "Cancel",
    saveChanges: "Save changes",
    saveDraft: "Save as draft",
    complete: "Mark completed",
    overrideTitle: "This salary is completed",
    overrideText:
      "You're changing it as a super admin. It's calculated with the daily salary and rules it was completed with.",
    negativeNet: "Deductions are more than the total earnings.",
    basicSalary: "Basic salary (per day)",
    fromConfigs: "From System Configs",
    fromSnapshot: "Rate this salary was completed with",
    workedDays: "Worked days",
    required: "Required.",
    enterZero: "Enter 0 if none.",
    workedDaysPlaceholder: "e.g. 26",
    poyaDays: "Worked poya days",
    extraPoyaDays: "Extra poya days",
    sundayDays: "Worked Sundays",
    deepCleaningDays: "Deep cleaning days",
    mercantileDays: "Worked mercantile holidays",
    companyHolidayDays: "Company holidays",
    leaveDays: "Worked leave days",
    ot1: "OT1",
    ot2: "OT2",
    ot1Hours: "OT1 hours",
    ot2Hours: "OT2 hours",
    nightShiftDays: "Night shift days",
    incentive: "Incentive",
    allowance: "Allowance",
    arrears: "Arrears",
    bypart: "Bypart",
    deductions: "Deductions",
    welfare: "Welfare",
    advance: "Advance",
    shanthaStores: "Shantha Stores",
    singer: "Singer",
    otherDeduction: "Other deduction",
    perDay: "/ day",
    perHour: "/ hour",
    inGross: "in gross",
    addedAfterEpf: "added after EPF",
    addedAfterEpfCap: "Added after EPF",
    basic: "basic",
    calculation: "Calculation",
    calcDays: "days",
    calcPoya: "poya",
    calcExtraPoya: "extra poya",
    calcSundays: "Sundays",
    calcMercantile: "mercantile",
    calcCompanyHolidays: "company holidays",
    calcNightShifts: "night shifts",
    calcLeaveDays: "leave days",
    calcDeepCleaning: "deep cleaning",
    calcHours: "h",
    grossSalary: "Gross salary",
    epf: "EPF ({pct} of gross)",
    afterEpf: "Salary after EPF",
    totalEarnings: "Total earnings",
    netSalary: "Net salary",
    companySide: "Company side (not added to salary)",
    employerEpf: "Employer EPF {pct} of gross",
    employerEtf: "Employer ETF {pct} of gross",
  },
  si: {
    addTitle: "වැටුප් විස්තර එක් කරන්න",
    editTitle: "වැටුප් විස්තර සංස්කරණය කරන්න",
    cancel: "අවලංගු කරන්න",
    saveChanges: "වෙනස්කම් සුරකින්න",
    saveDraft: "කෙටුම්පතක් ලෙස සුරකින්න",
    complete: "සම්පූර්ණ කළ ලෙස සලකුණු කරන්න",
    overrideTitle: "මෙම වැටුප සම්පූර්ණ කර ඇත",
    overrideText:
      "ඔබ එය සුපිරි පරිපාලකයෙකු ලෙස වෙනස් කරයි. එය සම්පූර්ණ කළ දෛනික වැටුප සහ නීති අනුව ගණනය කෙරේ.",
    negativeNet: "අඩු කිරීම් මුළු ඉපැයීම් වලට වඩා වැඩියි.",
    basicSalary: "මූලික වැටුප (දිනකට)",
    fromConfigs: "පද්ධති සැකසුම් වලින්",
    fromSnapshot: "සම්පූර්ණ කළ විට තිබූ අනුපාතය",
    workedDays: "වැඩ කළ දින",
    required: "අවශ්‍යයි.",
    enterZero: "නොමැති නම් 0 ඇතුළත් කරන්න.",
    workedDaysPlaceholder: "උදා. 26",
    poyaDays: "වැඩ කළ පෝය දින",
    extraPoyaDays: "අමතර පෝය දින",
    sundayDays: "වැඩ කළ ඉරිදා දින",
    deepCleaningDays: "ගැඹුරු පිරිසිදු කිරීමේ දින",
    mercantileDays: "වැඩ කළ වෙළඳ නිවාඩු දින",
    companyHolidayDays: "සමාගම් නිවාඩු දින",
    leaveDays: "වැඩ කළ නිවාඩු දින",
    ot1: "අතිකාල1",
    ot2: "අතිකාල2",
    ot1Hours: "අතිකාල1 පැය",
    ot2Hours: "අතිකාල2 පැය",
    nightShiftDays: "රාත්‍රී සේවා දින",
    incentive: "දිරි දීමනාව",
    allowance: "දීමනාව",
    arrears: "හිඟ මුදල්",
    bypart: "බයිපාට්",
    deductions: "අඩු කිරීම්",
    welfare: "සුභසාධන",
    advance: "අත්තිකාරම්",
    shanthaStores: "ශාන්ත ස්ටෝර්ස්",
    singer: "සිංගර්",
    otherDeduction: "වෙනත් අඩු කිරීම්",
    perDay: "/ දිනකට",
    perHour: "/ පැයකට",
    inGross: "දළ වැටුපට",
    addedAfterEpf: "EPF න් පසු එකතු වේ",
    addedAfterEpfCap: "EPF න් පසු එකතු වේ",
    basic: "මූලික",
    calculation: "ගණනය කිරීම",
    calcDays: "දින",
    calcPoya: "පෝය",
    calcExtraPoya: "අමතර පෝය",
    calcSundays: "ඉරිදා",
    calcMercantile: "වෙළඳ නිවාඩු",
    calcCompanyHolidays: "සමාගම් නිවාඩු",
    calcNightShifts: "රාත්‍රී සේවා",
    calcLeaveDays: "නිවාඩු දින",
    calcDeepCleaning: "ගැඹුරු පිරිසිදු කිරීම්",
    calcHours: "පැය",
    grossSalary: "දළ වැටුප",
    epf: "EPF (දළ වැටුපෙන් {pct})",
    afterEpf: "EPF න් පසු වැටුප",
    totalEarnings: "මුළු ඉපැයීම්",
    netSalary: "ශුද්ධ වැටුප",
    companySide: "සමාගම් දායකත්වය (වැටුපට එකතු නොවේ)",
    employerEpf: "සේවා යෝජක EPF (දළ වැටුපෙන් {pct})",
    employerEtf: "සේවා යෝජක ETF (දළ වැටුපෙන් {pct})",
  },
} satisfies Record<SalaryLang, Record<string, string>>;

type SalaryFormModalProps = {
  open: boolean;
  employee: SalaryEmployee | null;
  /** Display name of the employee type the rate comes from. */
  employeeTypeName?: string | null;
  /** Existing salary when editing, null when adding. */
  record: Salary | null;
  /**
   * Daily salary and rules to calculate with: the employee type's current
   * ones from System Configs, or - for a completed salary a super admin is
   * overriding - the ones it was completed with. The backend checks both.
   */
  dailyRate: number;
  rules: SalaryRules;
  periodLabel: string;
  onClose: () => void;
  onSubmit: (values: SalaryInput, status: SalaryStatus) => void;
  submitting?: boolean;
};

export const SalaryFormModal = ({
  open,
  employee,
  employeeTypeName,
  record,
  dailyRate,
  rules,
  periodLabel,
  onClose,
  onSubmit,
  submitting,
}: SalaryFormModalProps) => {
  const [form] = Form.useForm<SalaryInput>();
  /** Which footer button submitted the form. */
  const submitStatus = useRef<SalaryStatus>("DRAFT");
  const isOverride = record?.status === "COMPLETED";
  // Shared with the salary details, and remembered across visits.
  const [lang, changeLang] = useSalaryLang();
  const t = TEXT[lang];
  const isEdit = record !== null;
  const workedDays = Form.useWatch("workedDays", form) ?? 0;
  const poyaDays = Form.useWatch("poyaDays", form) ?? 0;
  const extraPoyaDays = Form.useWatch("extraPoyaDays", form) ?? 0;
  const sundayDays = Form.useWatch("sundayDays", form) ?? 0;
  const leaveDays = Form.useWatch("leaveDays", form) ?? 0;
  const mercantileDays = Form.useWatch("mercantileDays", form) ?? 0;
  const companyHolidayDays = Form.useWatch("companyHolidayDays", form) ?? 0;
  const deepCleaningDays = Form.useWatch("deepCleaningDays", form) ?? 0;
  const nightShiftDays = Form.useWatch("nightShiftDays", form) ?? 0;
  const incentive = Form.useWatch("incentive", form) ?? 0;
  const allowance = Form.useWatch("allowance", form) ?? 0;
  const arrears = Form.useWatch("arrears", form) ?? 0;
  const bypart = Form.useWatch("bypart", form) ?? 0;
  const welfareDeduction = Form.useWatch("welfareDeduction", form) ?? 0;
  const advanceDeduction = Form.useWatch("advanceDeduction", form) ?? 0;
  const shanthaStoresDeduction = Form.useWatch("shanthaStoresDeduction", form) ?? 0;
  const singerDeduction = Form.useWatch("singerDeduction", form) ?? 0;
  const otherDeduction = Form.useWatch("otherDeduction", form) ?? 0;
  const ot1Hours = Form.useWatch("ot1Hours", form) ?? 0;
  const ot2Hours = Form.useWatch("ot2Hours", form) ?? 0;
  const s = calculateSalary(dailyRate, rules, { workedDays, poyaDays, extraPoyaDays, sundayDays, leaveDays, mercantileDays, companyHolidayDays, deepCleaningDays, nightShiftDays, incentive, allowance, arrears, bypart, welfareDeduction, advanceDeduction, shanthaStoresDeduction, singerDeduction, otherDeduction, ot1Hours, ot2Hours });

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue(record
        ? {
            workedDays: record.workedDays,
            poyaDays: record.poyaDays,
            extraPoyaDays: record.extraPoyaDays,
            sundayDays: record.sundayDays,
            leaveDays: record.leaveDays,
            mercantileDays: record.mercantileDays,
            companyHolidayDays: record.companyHolidayDays,
            deepCleaningDays: record.deepCleaningDays,
            nightShiftDays: record.nightShiftDays,
            incentive: record.incentive,
            allowance: record.allowance,
            arrears: record.arrears,
            bypart: record.bypart,
            welfareDeduction: record.welfareDeduction,
            advanceDeduction: record.advanceDeduction,
            shanthaStoresDeduction: record.shanthaStoresDeduction,
            singerDeduction: record.singerDeduction,
            otherDeduction: record.otherDeduction ?? 0,
            ot1Hours: record.ot1Hours,
            ot2Hours: record.ot2Hours,
          }
        : EMPTY_SALARY_INPUT);
  }, [open, record, form]);

  // Re-run validation so any visible error messages switch language too.
  useEffect(() => {
    const withErrors = form
      .getFieldsError()
      .filter((f) => f.errors.length > 0)
      .map((f) => f.name);
    if (withErrors.length > 0) form.validateFields(withErrors).catch(() => {});
  }, [lang, form]);

  const zeroRule = [{ required: true, message: t.enterZero }];
  const negativeNet = s.netSalary < 0;
  const submit = (status: SalaryStatus) => {
    submitStatus.current = status;
    form.submit();
  };

  return (
    <Modal
      title={
        <div className="flex items-start justify-between gap-3 pr-8">
          <div>
            <p>{isEdit ? t.editTitle : t.addTitle}</p>
            {employee ? (
              <p className="text-xs font-normal text-zinc-500">
                {employee.name} · {employee.epfNo} · {localizePeriod(periodLabel, lang)}
              </p>
            ) : null}
          </div>
          <SalaryLangToggle value={lang} onChange={changeLang} />
        </div>
      }
      open={open}
      onCancel={onClose}
      width="min(62rem, calc(100vw - 2rem))" // ~992px at 100%; rem so it grows with the text-size setting
      destroyOnHidden
      centered
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button onClick={onClose}>{t.cancel}</Button>
          {isOverride ? null : (
            <Button loading={submitting} disabled={negativeNet} onClick={() => submit("DRAFT")}>
              {t.saveDraft}
            </Button>
          )}
          <Button type="primary" loading={submitting} disabled={negativeNet} onClick={() => submit("COMPLETED")}>
            {isOverride ? t.saveChanges : t.complete}
          </Button>
        </div>
      }
    >
      {isOverride ? (
        <Alert className="!mt-4" type="warning" showIcon title={t.overrideTitle} description={t.overrideText} />
      ) : null}
      {negativeNet ? <Alert className="!mt-4" type="error" showIcon title={t.negativeNet} /> : null}
      <div lang={lang} className="mt-4 grid gap-6 md:grid-cols-[1fr_23rem]">
        {/* Left: inputs */}
        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          onFinish={(values) =>
            onSubmit(
              {
              workedDays: values.workedDays,
              poyaDays: values.poyaDays ?? 0,
              extraPoyaDays: values.extraPoyaDays ?? 0,
              sundayDays: values.sundayDays ?? 0,
              leaveDays: values.leaveDays ?? 0,
              mercantileDays: values.mercantileDays ?? 0,
              companyHolidayDays: values.companyHolidayDays ?? 0,
              deepCleaningDays: values.deepCleaningDays ?? 0,
              nightShiftDays: values.nightShiftDays ?? 0,
              incentive: values.incentive ?? 0,
              allowance: values.allowance ?? 0,
              arrears: values.arrears ?? 0,
              bypart: values.bypart ?? 0,
              welfareDeduction: values.welfareDeduction ?? 0,
              advanceDeduction: values.advanceDeduction ?? 0,
              shanthaStoresDeduction: values.shanthaStoresDeduction ?? 0,
              singerDeduction: values.singerDeduction ?? 0,
              otherDeduction: values.otherDeduction ?? 0,
              ot1Hours: values.ot1Hours ?? 0,
              ot2Hours: values.ot2Hours ?? 0,
              },
              submitStatus.current,
            )
          }
        >
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Form.Item label={t.basicSalary} extra={isOverride ? t.fromSnapshot : `${t.fromConfigs} · ${employeeTypeName ?? ""}`}>
              <InputNumber className="!w-full" value={dailyRate} disabled prefix="Rs." precision={2} />
            </Form.Item>
            <Form.Item
              name="workedDays"
              label={t.workedDays}
              rules={[{ required: true, message: t.required }]}
            >
              <InputNumber className="!w-full" min={0} max={31} precision={0} placeholder={t.workedDaysPlaceholder} autoFocus />
            </Form.Item>

            <Form.Item
              name="poyaDays"
              label={t.poyaDays}
              extra={`${formatLKR(s.poyaRate)} ${t.perDay} (× ${fmtNum(rules.poyaDayMultiplier)})`}
              rules={zeroRule}
            >
              <InputNumber className="!w-full" min={0} max={5} precision={0} />
            </Form.Item>
            <Form.Item
              name="extraPoyaDays"
              label={t.extraPoyaDays}
              extra={`${formatLKR(s.extraPoyaRate)} ${t.perDay} (× ${fmtNum(rules.extraPoyaDayMultiplier)}), ${t.inGross}`}
              rules={zeroRule}
            >
              <InputNumber className="!w-full" min={0} max={5} precision={0} />
            </Form.Item>
            <Form.Item
              name="sundayDays"
              label={t.sundayDays}
              extra={`${formatLKR(s.sundayRate)} ${t.perDay} (× ${fmtNum(rules.sundayMultiplier)})`}
              rules={zeroRule}
            >
              <InputNumber className="!w-full" min={0} max={5} precision={0} />
            </Form.Item>
            <Form.Item
              name="deepCleaningDays"
              label={t.deepCleaningDays}
              extra={`${formatLKR(s.deepCleaningRate)} ${t.perDay} (× ${fmtNum(rules.deepCleaningMultiplier)}), ${t.addedAfterEpf}`}
              rules={zeroRule}
            >
              <InputNumber className="!w-full" min={0} max={31} precision={0} />
            </Form.Item>

            <Form.Item
              name="mercantileDays"
              label={t.mercantileDays}
              extra={`${formatLKR(s.mercantileRate)} ${t.perDay} (${t.basic} × ${fmtNum(rules.mercantileDayMultiplier)}), ${t.inGross}`}
              rules={zeroRule}
            >
              <InputNumber className="!w-full" min={0} max={10} precision={0} />
            </Form.Item>
            <Form.Item
              name="companyHolidayDays"
              label={t.companyHolidayDays}
              extra={`${formatLKR(s.companyHolidayRate)} ${t.perDay} (${t.basic} × ${fmtNum(rules.companyHolidayMultiplier)}), ${t.inGross}`}
              rules={zeroRule}
            >
              <InputNumber className="!w-full" min={0} max={31} precision={0} />
            </Form.Item>
            <Form.Item
              name="leaveDays"
              label={t.leaveDays}
              extra={`${formatLKR(s.leaveRate)} ${t.perDay} (${t.basic} × ${fmtNum(rules.leaveDayMultiplier)}), ${t.addedAfterEpf}`}
              rules={zeroRule}
            >
              <InputNumber className="!w-full" min={0} max={31} precision={0} />
            </Form.Item>

            <Form.Item
              name="ot1Hours"
              label={t.ot1Hours}
              extra={`${formatLKR(s.ot1Rate)} ${t.perHour} (÷ ${fmtNum(rules.hoursPerDay)} × ${fmtNum(rules.ot1Multiplier)})`}
              rules={zeroRule}
            >
              <InputNumber className="!w-full" min={0} max={300} precision={1} step={0.5} />
            </Form.Item>
            <Form.Item
              name="ot2Hours"
              label={t.ot2Hours}
              extra={`${formatLKR(s.ot2Rate)} ${t.perHour} (÷ ${fmtNum(rules.hoursPerDay)} × ${fmtNum(rules.ot2Multiplier)})`}
              rules={zeroRule}
            >
              <InputNumber className="!w-full" min={0} max={300} precision={1} step={0.5} />
            </Form.Item>

            <Form.Item
              name="nightShiftDays"
              label={t.nightShiftDays}
              extra={`${formatLKR(s.nightShiftRate)} ${t.perDay} (${t.basic} ÷ ${fmtNum(rules.nightShiftDivisor)}), ${t.inGross}`}
              rules={zeroRule}
            >
              <InputNumber className="!w-full" min={0} max={31} precision={0} />
            </Form.Item>
            <Form.Item
              name="incentive"
              label={t.incentive}
              extra={t.addedAfterEpfCap}
              rules={zeroRule}
            >
              <InputNumber
                className="!w-full"
                min={0}
                precision={2}
                prefix="Rs."
                formatter={moneyFormatter}
                parser={moneyParser}
              />
            </Form.Item>
            {(
              [
                ["allowance", t.allowance],
                ["arrears", t.arrears],
                ["bypart", t.bypart],
              ] as const
            ).map(([name, label]) => (
              <Form.Item
                key={name}
                name={name}
                label={label}
                extra={t.addedAfterEpfCap}
                rules={zeroRule}
              >
                <InputNumber
                  className="!w-full"
                  min={0}
                  precision={2}
                  prefix="Rs."
                  formatter={moneyFormatter}
                  parser={moneyParser}
                />
              </Form.Item>
            ))}
          </div>

          <p className="mb-2 border-t border-zinc-100 pt-3 text-xs font-semibold uppercase tracking-wide text-zinc-500">
            {t.deductions}
          </p>
          <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
            {(
              [
                ["welfareDeduction", t.welfare],
                ["advanceDeduction", t.advance],
                ["shanthaStoresDeduction", t.shanthaStores],
                ["singerDeduction", t.singer],
                ["otherDeduction", t.otherDeduction],
              ] as const
            ).map(([name, label]) => (
              <Form.Item
                key={name}
                name={name}
                label={label}
                rules={zeroRule}
                className="!mb-0"
              >
                <InputNumber
                className="!w-full"
                min={0}
                precision={2}
                prefix="Rs."
                formatter={moneyFormatter}
                parser={moneyParser}
                />
              </Form.Item>
            ))}
          </div>
        </Form>

        {/* Right: live calculation */}
        <div className="h-fit rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">{t.calculation}</p>
          <div className="flex justify-between gap-3 text-zinc-600">
            <span>
              {workedDays} {t.calcDays} × {formatLKR(dailyRate)}
            </span>
            <span className="whitespace-nowrap tabular-nums">{formatLKR(s.normalPay)}</span>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-zinc-600">
            <span>
              {poyaDays} {t.calcPoya} × {formatLKR(s.poyaRate)}
            </span>
            <span className="whitespace-nowrap tabular-nums">{formatLKR(s.poyaPay)}</span>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-zinc-600">
            <span>
              {extraPoyaDays} {t.calcExtraPoya} × {formatLKR(s.extraPoyaRate)}
            </span>
            <span className="whitespace-nowrap tabular-nums">{formatLKR(s.extraPoyaPay)}</span>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-zinc-600">
            <span>
              {sundayDays} {t.calcSundays} × {formatLKR(s.sundayRate)}
            </span>
            <span className="whitespace-nowrap tabular-nums">{formatLKR(s.sundayPay)}</span>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-zinc-600">
            <span>
              {mercantileDays} {t.calcMercantile} × {formatLKR(s.mercantileRate)}
            </span>
            <span className="whitespace-nowrap tabular-nums">{formatLKR(s.mercantilePay)}</span>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-zinc-600">
            <span>
              {companyHolidayDays} {t.calcCompanyHolidays} × {formatLKR(s.companyHolidayRate)}
            </span>
            <span className="whitespace-nowrap tabular-nums">{formatLKR(s.companyHolidayPay)}</span>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-zinc-600">
            <span>
              {nightShiftDays} {t.calcNightShifts} × {formatLKR(s.nightShiftRate)}
            </span>
            <span className="whitespace-nowrap tabular-nums">{formatLKR(s.nightShiftPay)}</span>
          </div>
          <div className="mt-2 flex justify-between gap-3 border-t border-zinc-200 pt-2 font-medium text-zinc-800">
            <span>{t.grossSalary}</span>
            <span className="whitespace-nowrap tabular-nums">{formatLKR(s.dayPay)}</span>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-zinc-600">
            <span>{t.epf.replaceAll("{pct}", fmtPct(rules.epfEmployeeRate))}</span>
            <span className="whitespace-nowrap tabular-nums text-red-600">- {formatLKR(s.epf)}</span>
          </div>
          <div className="mt-2 flex justify-between gap-3 border-t border-zinc-200 pt-2 font-medium text-zinc-800">
            <span>{t.afterEpf}</span>
            <span className="whitespace-nowrap tabular-nums">{formatLKR(s.afterEpf)}</span>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-zinc-600">
            <span>
              + {leaveDays} {t.calcLeaveDays} × {formatLKR(s.leaveRate)}
            </span>
            <span className="whitespace-nowrap tabular-nums">{formatLKR(s.leavePay)}</span>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-zinc-600">
            <span>
              + {deepCleaningDays} {t.calcDeepCleaning} × {formatLKR(s.deepCleaningRate)}
            </span>
            <span className="whitespace-nowrap tabular-nums">{formatLKR(s.deepCleaningPay)}</span>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-zinc-600">
            <span>
              + {t.ot1} {ot1Hours} {t.calcHours} × {formatLKR(s.ot1Rate)}
            </span>
            <span className="whitespace-nowrap tabular-nums">{formatLKR(s.ot1Pay)}</span>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-zinc-600">
            <span>
              + {t.ot2} {ot2Hours} {t.calcHours} × {formatLKR(s.ot2Rate)}
            </span>
            <span className="whitespace-nowrap tabular-nums">{formatLKR(s.ot2Pay)}</span>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-zinc-600">
            <span>+ {t.incentive}</span>
            <span className="whitespace-nowrap tabular-nums">{formatLKR(incentive)}</span>
          </div>
          {(
            [
              ["allowance", t.allowance, allowance],
              ["arrears", t.arrears, arrears],
              ["bypart", t.bypart, bypart],
            ] as const
          ).map(([key, label, value]) => (
            <div key={key} className="mt-1 flex justify-between gap-3 text-zinc-600">
              <span>+ {label}</span>
              <span className="whitespace-nowrap tabular-nums">{formatLKR(value)}</span>
            </div>
          ))}
          <div className="mt-2 flex justify-between gap-3 border-t border-zinc-200 pt-2 font-medium text-zinc-800">
            <span>{t.totalEarnings}</span>
            <span className="whitespace-nowrap tabular-nums">{formatLKR(s.totalBeforeDeductions)}</span>
          </div>
          {(
            [
              ["welfare", t.welfare, welfareDeduction],
              ["advance", t.advance, advanceDeduction],
              ["shanthaStores", t.shanthaStores, shanthaStoresDeduction],
              ["singer", t.singer, singerDeduction],
              ["other", t.otherDeduction, otherDeduction],
            ] as const
          ).map(([key, label, value]) => (
            <div key={key} className="mt-1 flex justify-between gap-3 text-zinc-600">
              <span>- {label}</span>
              <span className="whitespace-nowrap tabular-nums text-red-600">- {formatLKR(value)}</span>
            </div>
          ))}
          <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-ink px-3 py-2.5 text-white">
            <span className="text-sm font-medium text-white/70">{t.netSalary}</span>
            <span className="font-display text-lg font-bold whitespace-nowrap tabular-nums">{formatLKR(s.netSalary)}</span>
          </div>
          <div className="mt-3 border-t border-dashed border-zinc-300 pt-2 text-xs text-zinc-500">
            <p className="mb-1 font-semibold uppercase tracking-wide">{t.companySide}</p>
            <div className="flex justify-between gap-3">
              <span>{t.employerEpf.replaceAll("{pct}", fmtPct(rules.epfEmployerRate))}</span>
              <span className="whitespace-nowrap tabular-nums">{formatLKR(s.epfEmployer)}</span>
            </div>
            <div className="mt-0.5 flex justify-between gap-3">
              <span>{t.employerEtf.replaceAll("{pct}", fmtPct(rules.etfEmployerRate))}</span>
              <span className="whitespace-nowrap tabular-nums">{formatLKR(s.etfEmployer)}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
