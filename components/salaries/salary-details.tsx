"use client";

import { DownloadOutlined, EditOutlined, PrinterOutlined } from "@ant-design/icons";
import { App, Button, Descriptions, Modal, Tag, Tooltip } from "antd";
import { type Ref, useEffect, useRef, useState } from "react";

import { COMPANY } from "@/constants/company";
import type { Salary, SalaryEmployee } from "@/lib/api/salaries";
import { formatDateTime } from "@/lib/format";
import { calculateSalary, fmtNum, fmtPct, formatLKR, withoutDeepCleaning } from "@/lib/salary";

import { type Lang, localizePeriod, multilingual, SalaryLangToggle, type SalaryLang, useSalaryLang } from "./salary-lang";

type SalaryBranch = { id: string; name: string; city: string };

/**
 * Strings for the salary details (English or Sinhala, as switched) and the
 * pay sheet (all three together, as "English/සිංහල/தமிழ்").
 */
const TEXT = {
  en: {
    salaryDetails: "Salary details",
    paySheet: "Pay sheet",
    close: "Close",
    edit: "Edit",
    print: "Print",
    download: "Download PDF",
    downloadFailed: "Could not download the pay sheet. Please try again.",
    completed: "Completed",
    draft: "Draft",
    draftNotFinal: "Draft - not final",
    name: "Name",
    employee: "Employee",
    employeeType: "Employee type",
    epfNo: "EPF No",
    serviceNo: "Service No",
    branch: "Branch",
    period: "Period",
    status: "Status",
    lastUpdated: "Last updated",
    completedAt: "Completed",
    atBy: "{date} by {name}",
    days: "days",
    hours: "hours",
    basic: "basic",
    fixedAmount: "Fixed amount",
    colDescription: "Description",
    colQty: "Days · Hours",
    colDayWage: "Day wage",
    colAmount: "Amount",
    workedDays: "Worked days",
    poyaDays: "Worked poya days",
    extraPoyaDays: "Poya day allowance",
    sundayDays: "Worked Sundays",
    mercantileDays: "Mercantile holidays",
    companyHolidayDays: "Company holidays",
    nightShiftDays: "Night shift days",
    grossSalary: "Gross salary",
    epfDeduction: "EPF deduction",
    epfDetail: "{pct} of gross salary",
    afterEpf: "Salary after EPF",
    leaveDays: "Worked leave days",
    deepCleaningDays: "Deep cleaning days",
    ot1: "OT1",
    ot2: "OT2",
    incentive: "Incentive",
    allowance: "Allowance",
    arrears: "Arrears",
    bypart: "Boi pass",
    totalEarnings: "Total earnings",
    welfare: "Welfare",
    advance: "Advance",
    lateDeduction: "Late deduction",
    singer: "Singer",
    otherDeduction: "Other deduction",
    netSalary: "Net salary",
    companyContributions: "Company contributions (not added to salary)",
    employerEpf: "Employer EPF {pct} of gross ({amount})",
    employerEtf: "Employer ETF {pct} of gross ({amount})",
    preparedBy: "Prepared by",
    employeeSignature: "Employee signature",
    generated: "Generated {date} · Computer-generated pay sheet",
  },
  si: {
    salaryDetails: "වැටුප් විස්තර",
    paySheet: "වැටුප් පත්‍රිකාව",
    close: "වසන්න",
    edit: "සංස්කරණය කරන්න",
    print: "මුද්‍රණය කරන්න",
    download: "PDF බාගන්න",
    downloadFailed: "වැටුප් පත්‍රිකාව බාගත කළ නොහැකි විය. නැවත උත්සාහ කරන්න.",
    completed: "සම්පූර්ණයි",
    draft: "කෙටුම්පත",
    draftNotFinal: "කෙටුම්පත - අවසාන නොවේ",
    name: "නම",
    employee: "සේවකයා",
    employeeType: "සේවක වර්ගය",
    epfNo: "EPF අංකය",
    serviceNo: "සේවා අංකය",
    branch: "ශාඛාව",
    period: "කාලය",
    status: "තත්ත්වය",
    lastUpdated: "අවසන් යාවත්කාලීනය",
    completedAt: "සම්පූර්ණ කළේ",
    atBy: "{date} - {name} විසින්",
    days: "දින",
    hours: "පැය",
    basic: "මූලික",
    fixedAmount: "ස්ථාවර මුදල",
    colDescription: "විස්තරය",
    colQty: "දින · පැය",
    colDayWage: "දින වැටුප",
    colAmount: "මුදල",
    workedDays: "වැඩ කළ දින",
    poyaDays: "වැඩ කළ පෝය දින",
    extraPoyaDays: "පෝය දින දීමනාව",
    sundayDays: "වැඩ කළ ඉරිදා දින",
    mercantileDays: "වෙළඳ නිවාඩු දින",
    companyHolidayDays: "සමාගම් නිවාඩු දින",
    nightShiftDays: "රාත්‍රී සේවා දින",
    grossSalary: "දළ වැටුප",
    epfDeduction: "EPF අඩු කිරීම",
    epfDetail: "දළ වැටුපෙන් {pct}",
    afterEpf: "EPF න් පසු වැටුප",
    leaveDays: "වැඩ කළ නිවාඩු දින",
    deepCleaningDays: "ගැඹුරු පිරිසිදු කිරීමේ දින",
    ot1: "අතිකාල1",
    ot2: "අතිකාල2",
    incentive: "දිරි දීමනාව",
    allowance: "දීමනාව",
    arrears: "හිඟ මුදල්",
    bypart: "බොයි පාස්",
    totalEarnings: "මුළු ඉපැයීම්",
    welfare: "සුභසාධන",
    advance: "අත්තිකාරම්",
    lateDeduction: "ප්‍රමාද අඩු කිරීම",
    singer: "සිංගර්",
    otherDeduction: "වෙනත් අඩු කිරීම්",
    netSalary: "ශුද්ධ වැටුප",
    companyContributions: "සමාගම් දායකත්වය (වැටුපට එකතු නොවේ)",
    employerEpf: "සේවා යෝජක EPF දළ වැටුපෙන් {pct} ({amount})",
    employerEtf: "සේවා යෝජක ETF දළ වැටුපෙන් {pct} ({amount})",
    preparedBy: "සකස් කළේ",
    employeeSignature: "සේවකයාගේ අත්සන",
    generated: "ජනනය කළේ {date} · පරිගණකයෙන් ජනනය කළ වැටුප් පත්‍රිකාව",
  },
  ta: {
    salaryDetails: "சம்பள விவரங்கள்",
    paySheet: "சம்பளச் சீட்டு",
    close: "மூடு",
    edit: "திருத்து",
    print: "அச்சிடு",
    download: "PDF பதிவிறக்கு",
    downloadFailed: "சம்பளச் சீட்டைப் பதிவிறக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    completed: "நிறைவு",
    draft: "வரைவு",
    draftNotFinal: "வரைவு - இறுதியானது அல்ல",
    name: "பெயர்",
    employee: "ஊழியர்",
    employeeType: "ஊழியர் வகை",
    epfNo: "EPF இலக்கம்",
    serviceNo: "சேவை இலக்கம்",
    branch: "கிளை",
    period: "காலம்",
    status: "நிலை",
    lastUpdated: "கடைசியாகப் புதுப்பித்தது",
    completedAt: "நிறைவுசெய்தது",
    atBy: "{date} - {name} ஆல்",
    days: "நாட்கள்",
    hours: "மணித்தியாலங்கள்",
    basic: "அடிப்படை",
    fixedAmount: "நிலையான தொகை",
    colDescription: "விவரம்",
    colQty: "நாட்கள் · மணி",
    colDayWage: "நாள் கூலி",
    colAmount: "தொகை",
    workedDays: "வேலை செய்த நாட்கள்",
    poyaDays: "வேலை செய்த போயா நாட்கள்",
    extraPoyaDays: "போயா நாள் கொடுப்பனவு",
    sundayDays: "வேலை செய்த ஞாயிற்றுக்கிழமைகள்",
    mercantileDays: "வர்த்தக விடுமுறைகள்",
    companyHolidayDays: "நிறுவன விடுமுறைகள்",
    nightShiftDays: "இரவுப் பணி நாட்கள்",
    grossSalary: "மொத்தச் சம்பளம்",
    epfDeduction: "EPF கழிவு",
    epfDetail: "மொத்தச் சம்பளத்தில் {pct}",
    afterEpf: "EPF க்குப் பின் சம்பளம்",
    leaveDays: "வேலை செய்த விடுப்பு நாட்கள்",
    deepCleaningDays: "ஆழமான சுத்தம் செய்யும் நாட்கள்",
    ot1: "மேலதிக நேரம்1",
    ot2: "மேலதிக நேரம்2",
    incentive: "ஊக்கத்தொகை",
    allowance: "கொடுப்பனவு",
    arrears: "நிலுவைத் தொகை",
    bypart: "போய் பாஸ்",
    totalEarnings: "மொத்த வருமானம்",
    welfare: "நலன்புரி",
    advance: "முற்பணம்",
    lateDeduction: "தாமதக் கழிவு",
    singer: "சிங்கர்",
    otherDeduction: "ஏனைய கழிவுகள்",
    netSalary: "நிகரச் சம்பளம்",
    companyContributions: "நிறுவனப் பங்களிப்பு (சம்பளத்தில் சேர்க்கப்படாது)",
    employerEpf: "தொழில் வழங்குநர் EPF மொத்தச் சம்பளத்தில் {pct} ({amount})",
    employerEtf: "தொழில் வழங்குநர் ETF மொத்தச் சம்பளத்தில் {pct} ({amount})",
    preparedBy: "தயாரித்தவர்",
    employeeSignature: "ஊழியர் கையொப்பம்",
    generated: "உருவாக்கப்பட்டது {date} · கணினியால் உருவாக்கப்பட்ட சம்பளச் சீட்டு",
  },
} satisfies Record<Lang, Record<string, string>>;

type Text = (typeof TEXT)[Lang];

/** Pay sheet strings: English, Sinhala and Tamil together. */
const PAY_SHEET_TEXT = multilingual(TEXT);

/** Fills {key} placeholders in a translated string. */
const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (m, k: string) => values[k] ?? m);

export const SalaryStatusTag = ({ status, lang = "en" }: { status: Salary["status"]; lang?: SalaryLang }) =>
  status === "COMPLETED" ? (
    <Tag color="green" variant="filled">
      {TEXT[lang].completed}
    </Tag>
  ) : (
    <Tag color="blue" variant="filled">
      {TEXT[lang].draft}
    </Tag>
  );

/** Pay sheet column layout: description | days or hours | day wage (or hourly rate) | amount. */
const RATE_GRID = "grid grid-cols-[minmax(0,1fr)_4.5rem_7.5rem_7.5rem] items-center gap-x-3";

type LineProps = {
  t: Text;
  label: string;
  value: number;
  /** Days or hours worked; leave out for a fixed amount. */
  qty?: number;
  unit?: "days" | "hours";
  /** Pay per day (or per hour for OT). */
  rate?: number;
  /** How the rate is worked out, e.g. "basic × 1.5". */
  how?: string;
  /** Show days/hours and the day wage in their own columns (pay sheet). */
  withRates?: boolean;
};

const Line = ({ t, label, value, qty, unit = "days", rate, how, withRates }: LineProps) => {
  const fixed = qty === undefined || rate === undefined;
  if (withRates) {
    return (
      <div className={`${RATE_GRID} px-4 py-2.5 text-sm`}>
        <span className="text-zinc-600">
          {label}
          {how || fixed ? <span className="block text-xs text-zinc-400">{fixed ? t.fixedAmount : how}</span> : null}
        </span>
        <span className="text-right tabular-nums text-zinc-700">
          {fixed ? "" : unit === "hours" ? `${fmtNum(qty)} h` : fmtNum(qty)}
        </span>
        <span className="whitespace-nowrap text-right tabular-nums text-zinc-700">
          {fixed ? "" : unit === "hours" ? `${formatLKR(rate)} /h` : formatLKR(rate)}
        </span>
        <span className="whitespace-nowrap text-right tabular-nums text-zinc-900">{formatLKR(value)}</span>
      </div>
    );
  }
  const detail = fixed
    ? t.fixedAmount
    : `${qty} ${unit === "hours" ? t.hours : t.days} × ${formatLKR(rate)}${how ? ` (${how})` : ""}`;
  return (
    <div className="flex justify-between gap-3 px-4 py-2.5 text-sm">
      <span className="text-zinc-600">
        {label}
        <span className="block text-xs text-zinc-400">{detail}</span>
      </span>
      <span className="self-center whitespace-nowrap tabular-nums text-zinc-900">{formatLKR(value)}</span>
    </div>
  );
};

/**
 * Recalculated from the salary's own snapshot (rate + rules), so it always
 * matches what was saved. The pay sheet (paySheet) adds Days/Hours and Day
 * wage columns - OT rows show their hours and hourly rate there - and, like the
 * payroll, leaves deep cleaning out (audit), so its earnings and net salary
 * are without deep cleaning pay.
 */
const Breakdown = ({ record, t, paySheet = false }: { record: Salary; t: Text; paySheet?: boolean }) => {
  const r = record.rules;
  const full = calculateSalary(record.dailyRate, r, record);
  const s = paySheet ? withoutDeepCleaning(full) : full;
  const withRates = paySheet;
  const basicX = (m: number) => `${t.basic} × ${fmtNum(m)}`;
  const line = { t, withRates };
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200">
      <div className="divide-y divide-zinc-100">
        {withRates ? (
          <div className={`${RATE_GRID} bg-zinc-50 px-4 py-2 text-[0.6875rem] font-semibold text-zinc-500`}>
            <span>{t.colDescription}</span>
            <span className="text-right">{t.colQty}</span>
            <span className="text-right">{t.colDayWage}</span>
            <span className="text-right">{t.colAmount}</span>
          </div>
        ) : null}
        <Line {...line} label={t.workedDays} qty={record.workedDays} rate={record.dailyRate} value={s.normalPay} />
        <Line
          {...line}
          label={t.poyaDays}
          qty={record.poyaDays}
          rate={s.poyaRate}
          how={basicX(r.poyaDayMultiplier)}
          value={s.poyaPay}
        />
        <Line
          {...line}
          label={t.extraPoyaDays}
          qty={record.extraPoyaDays}
          rate={s.extraPoyaRate}
          how={basicX(r.extraPoyaDayMultiplier)}
          value={s.extraPoyaPay}
        />
        <Line
          {...line}
          label={t.sundayDays}
          qty={record.sundayDays}
          rate={s.sundayRate}
          how={basicX(r.sundayMultiplier)}
          value={s.sundayPay}
        />
        <Line
          {...line}
          label={t.mercantileDays}
          qty={record.mercantileDays}
          rate={s.mercantileRate}
          how={basicX(r.mercantileDayMultiplier)}
          value={s.mercantilePay}
        />
        <Line
          {...line}
          label={t.companyHolidayDays}
          qty={record.companyHolidayDays}
          rate={s.companyHolidayRate}
          how={basicX(r.companyHolidayMultiplier)}
          value={s.companyHolidayPay}
        />
        <Line
          {...line}
          label={t.nightShiftDays}
          qty={record.nightShiftDays}
          rate={s.nightShiftRate}
          how={`${t.basic} ÷ ${fmtNum(r.nightShiftDivisor)}`}
          value={s.nightShiftPay}
        />
        <div className="flex justify-between gap-3 bg-zinc-50 px-4 py-2.5 text-sm font-semibold">
          <span className="paysheet-label">{t.grossSalary}</span>
          <span className="whitespace-nowrap tabular-nums">{formatLKR(s.dayPay)}</span>
        </div>
        <div className="flex justify-between gap-3 px-4 py-2.5 text-sm">
          <span className="text-zinc-600">
            {t.epfDeduction}
            <span className="block text-xs text-zinc-400">{fill(t.epfDetail, { pct: fmtPct(r.epfEmployeeRate) })}</span>
          </span>
          <span className="self-center whitespace-nowrap tabular-nums text-red-600">- {formatLKR(s.epf)}</span>
        </div>
        <div className="flex justify-between gap-3 bg-zinc-50 px-4 py-2.5 text-sm font-semibold">
          <span className="paysheet-label">{t.afterEpf}</span>
          <span className="whitespace-nowrap tabular-nums">{formatLKR(s.afterEpf)}</span>
        </div>
        <Line
          {...line}
          label={t.leaveDays}
          qty={record.leaveDays}
          rate={s.leaveRate}
          how={basicX(r.leaveDayMultiplier)}
          value={s.leavePay}
        />
        {paySheet ? null : (
          <Line
            {...line}
            label={t.deepCleaningDays}
            qty={record.deepCleaningDays}
            rate={s.deepCleaningRate}
            how={basicX(r.deepCleaningMultiplier)}
            value={s.deepCleaningPay}
          />
        )}
        <Line
          {...line}
          label={t.ot1}
          qty={record.ot1Hours}
          unit="hours"
          rate={s.ot1Rate}
          how={`${t.basic} ÷ ${fmtNum(r.hoursPerDay)} × ${fmtNum(r.ot1Multiplier)}`}
          value={s.ot1Pay}
        />
        <Line
          {...line}
          label={t.ot2}
          qty={record.ot2Hours}
          unit="hours"
          rate={s.ot2Rate}
          how={`${t.basic} ÷ ${fmtNum(r.hoursPerDay)} × ${fmtNum(r.ot2Multiplier)}`}
          value={s.ot2Pay}
        />
        <Line {...line} label={t.incentive} value={record.incentive} />
        <Line {...line} label={t.allowance} value={record.allowance} />
        <Line {...line} label={t.arrears} value={record.arrears} />
        <Line {...line} label={t.bypart} value={record.bypart} />
        <div className="flex justify-between gap-3 bg-zinc-50 px-4 py-2.5 text-sm font-semibold">
          <span className="paysheet-label">{t.totalEarnings}</span>
          <span className="whitespace-nowrap tabular-nums">{formatLKR(s.totalBeforeDeductions)}</span>
        </div>
        {(
          [
            ["welfare", t.welfare, record.welfareDeduction],
            ["advance", t.advance, record.advanceDeduction],
            ["late", t.lateDeduction, record.lateDeduction ?? 0],
            ["singer", t.singer, record.singerDeduction],
            ["other", t.otherDeduction, record.otherDeduction ?? 0],
          ] as const
        ).map(([key, label, value]) => (
          <div key={key} className="flex justify-between gap-3 px-4 py-2.5 text-sm">
            <span className="text-zinc-600">{label}</span>
            <span className={`tabular-nums ${value ? "text-red-600" : "text-zinc-400"}`}>- {formatLKR(value)}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between bg-ink px-5 py-4 text-white">
        <span className="paysheet-label text-sm font-medium text-white/70">{t.netSalary}</span>
        <span className="font-display text-2xl font-bold whitespace-nowrap tabular-nums">{formatLKR(s.netSalary)}</span>
      </div>
      <div className="bg-zinc-50 px-4 py-3 text-sm">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">{t.companyContributions}</p>
        <div className="flex justify-between gap-3 text-zinc-600">
          <span>{fill(t.employerEpf, { pct: fmtPct(r.epfEmployerRate), amount: formatLKR(s.dayPay) })}</span>
          <span className="whitespace-nowrap tabular-nums">{formatLKR(s.epfEmployer)}</span>
        </div>
        <div className="mt-1 flex justify-between gap-3 text-zinc-600">
          <span>{fill(t.employerEtf, { pct: fmtPct(r.etfEmployerRate), amount: formatLKR(s.dayPay) })}</span>
          <span className="whitespace-nowrap tabular-nums">{formatLKR(s.etfEmployer)}</span>
        </div>
      </div>
    </div>
  );
};

/** Modal title with the English / Sinhala switch on the right. */
const TitleWithLang = ({
  title,
  lang,
  onLang,
}: {
  title: string;
  lang: SalaryLang;
  onLang: (next: SalaryLang) => void;
}) => (
  <div className="flex items-center justify-between gap-3 pr-8">
    <span>{title}</span>
    <SalaryLangToggle value={lang} onChange={onLang} />
  </div>
);

type DetailsModalProps = {
  open: boolean;
  employee: SalaryEmployee | null;
  branch: SalaryBranch | null;
  record: Salary | null;
  /** Display name for record.employeeType (a code). */
  employeeTypeName?: string | null;
  periodLabel: string;
  onClose: () => void;
};

export const SalaryViewModal = ({
  open,
  employee,
  branch,
  record,
  employeeTypeName,
  periodLabel,
  onClose,
  onEdit,
  editDisabledReason,
}: DetailsModalProps & {
  onEdit: () => void;
  /** Set when the user may not edit this salary (e.g. completed and not a super admin). */
  editDisabledReason?: string | null;
}) => {
  const [lang, setLang] = useSalaryLang();
  const t = TEXT[lang];
  const atBy = (iso: string, by?: { name: string } | null) =>
    by ? fill(t.atBy, { date: formatDateTime(iso), name: by.name }) : formatDateTime(iso);

  return (
    <Modal
      title={<TitleWithLang title={t.salaryDetails} lang={lang} onLang={setLang} />}
      open={open}
      onCancel={onClose}
      width="min(50rem, calc(100vw - 2rem))"
      centered
      destroyOnHidden
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button onClick={onClose}>{t.close}</Button>
          <Tooltip title={editDisabledReason}>
            <Button type="primary" icon={<EditOutlined />} onClick={onEdit} disabled={!!editDisabledReason}>
              {t.edit}
            </Button>
          </Tooltip>
        </div>
      }
    >
      {employee && record ? (
        <div lang={lang}>
          <Descriptions
            size="small"
            column={{ xs: 1, sm: 2 }}
            className="!mb-5"
            items={[
              { label: t.name, children: employee.name },
              { label: t.employeeType, children: employeeTypeName ?? record.employeeType },
              { label: t.epfNo, children: employee.epfNo },
              { label: t.serviceNo, children: employee.serviceNo },
              { label: t.branch, children: branch?.name },
              { label: t.period, children: localizePeriod(periodLabel, lang) },
              { label: t.status, children: <SalaryStatusTag status={record.status} lang={lang} /> },
              { label: t.lastUpdated, children: atBy(record.updatedAt, record.updatedBy) },
              ...(record.completedAt
                ? [{ label: t.completedAt, children: atBy(record.completedAt, record.completedBy) }]
                : []),
            ]}
          />
          <Breakdown record={record} t={t} />
        </div>
      ) : null}
    </Modal>
  );
};

/**
 * Saves the rendered pay sheet as a one-page A4 PDF. The page is captured as an
 * image, so Sinhala text looks exactly as on screen without embedding fonts.
 * The libraries load only when someone downloads.
 */
const downloadPaySheetPdf = async (node: HTMLElement, fileName: string) => {
  const [{ domToPng }, { jsPDF }] = await Promise.all([import("modern-screenshot"), import("jspdf")]);
  const png = await domToPng(node, { scale: 2, backgroundColor: "#ffffff" });
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const margin = 10;
  const pageW = pdf.internal.pageSize.getWidth() - margin * 2;
  const pageH = pdf.internal.pageSize.getHeight() - margin * 2;
  // Fit to the page width, shrinking further if the sheet is taller than one page.
  const ratio = node.offsetHeight / node.offsetWidth;
  const w = Math.min(pageW, pageH / ratio);
  pdf.addImage(png, "PNG", margin + (pageW - w) / 2, margin, w, w * ratio);
  pdf.save(fileName);
};

const fileSafe = (v: string) => v.trim().replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "");

type PaySheetProps = {
  employee: Pick<SalaryEmployee, "name" | "epfNo" | "serviceNo">;
  branch: SalaryBranch | null;
  record: Salary;
  employeeTypeName?: string | null;
  periodLabel: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/** One employee's pay sheet, in English, Sinhala and Tamil together. */
const PaySheet = ({ employee, branch, record, employeeTypeName, periodLabel, className = "", ref }: PaySheetProps) => {
  const t = PAY_SHEET_TEXT;
  const period = localizePeriod(periodLabel, "all");
  return (
    <div ref={ref} className={`rounded-xl border border-zinc-200 bg-white p-6 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-4">
        <div>
          <p className="font-display text-xl font-bold text-zinc-900">{COMPANY.name}</p>
          <p className="text-xs text-zinc-500">
            {COMPANY.address.line1}, {COMPANY.address.city}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand">{t.paySheet}</p>
          <p className="text-sm text-zinc-700">{period}</p>
          {record.status === "DRAFT" ? (
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-amber-600">{t.draftNotFinal}</p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-8 gap-y-1 py-4 text-sm sm:grid-cols-3">
        {(
          [
            ["employee", t.employee, employee.name],
            ["type", t.employeeType, employeeTypeName ?? record.employeeType],
            ["branch", t.branch, branch?.name ?? "-"],
            ["epf", t.epfNo, employee.epfNo],
            ["service", t.serviceNo, employee.serviceNo],
            ["period", t.period, period],
          ] as const
        ).map(([key, k, v]) => (
          <div key={key}>
            <p className="text-[0.6875rem] text-zinc-400">{k}</p>
            <p className="font-medium text-zinc-800">{v}</p>
          </div>
        ))}
      </div>

      <Breakdown record={record} t={t} paySheet />

      <div className="mt-10 grid grid-cols-2 gap-10 text-center text-xs text-zinc-500">
        <div className="border-t border-zinc-300 pt-2">{t.preparedBy}</div>
        <div className="border-t border-zinc-300 pt-2">{t.employeeSignature}</div>
      </div>
      <p className="mt-6 text-center text-[0.625rem] text-zinc-400">
        {fill(t.generated, { date: new Date().toLocaleString() })}
      </p>
    </div>
  );
};

/** Printable pay sheet. The print CSS in globals.css prints only `.payslip-print`. */
export const PaySheetModal = ({
  open,
  employee,
  branch,
  record,
  employeeTypeName,
  periodLabel,
  onClose,
}: DetailsModalProps) => {
  const t = PAY_SHEET_TEXT;
  const { message } = App.useApp();
  const sheetRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const download = async () => {
    if (!sheetRef.current || !employee) return;
    setDownloading(true);
    try {
      // e.g. paysheet-EPF001-December-2026.pdf (English month so the name stays ASCII).
      await downloadPaySheetPdf(sheetRef.current, `paysheet-${fileSafe(employee.epfNo)}-${fileSafe(periodLabel)}.pdf`);
    } catch {
      message.error(t.downloadFailed);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Modal
      title={t.paySheet}
      open={open}
      onCancel={onClose}
      width="min(56rem, calc(100vw - 2rem))"
      centered
      destroyOnHidden
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button onClick={onClose}>{t.close}</Button>
          <Button icon={<PrinterOutlined />} onClick={() => window.print()}>
            {t.print}
          </Button>
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            loading={downloading}
            disabled={!record}
            onClick={download}
          >
            {t.download}
          </Button>
        </div>
      }
    >
      {employee && record ? (
        <PaySheet
          ref={sheetRef}
          className="payslip-print"
          employee={employee}
          branch={branch}
          record={record}
          employeeTypeName={employeeTypeName}
          periodLabel={periodLabel}
        />
      ) : null}
    </Modal>
  );
};

export type BulkPaySheet = {
  employee: Pick<SalaryEmployee, "id" | "name" | "epfNo" | "serviceNo">;
  branch: SalaryBranch | null;
  record: Salary;
  employeeTypeName?: string | null;
};

/**
 * Width each sheet is first laid out at before capture. Each sheet is then
 * widened (up to BULK_SHEET_MAX_WIDTH_PX) until its shape matches half an A4
 * landscape page, so it fills the full width of its half instead of being a
 * tall, narrow strip.
 */
const BULK_SHEET_WIDTH_PX = 600;
const BULK_SHEET_MAX_WIDTH_PX = 1600;

/**
 * Renders every pay sheet off-screen, captures each one as an image and saves
 * them as one A4 landscape PDF with two pay sheets side by side per page (with
 * a dashed cut line between them). Mount it to start; onDone fires once the
 * file is saved (or with the error if it failed).
 */
export const BulkPaySheetExport = ({
  sheets,
  periodLabel,
  fileName,
  onProgress,
  onDone,
}: {
  sheets: BulkPaySheet[];
  periodLabel: string;
  fileName: string;
  onProgress?: (done: number, total: number) => void;
  onDone: (error?: unknown) => void;
}) => {
  const nodes = useRef<(HTMLDivElement | null)[]>([]);
  const started = useRef(false);
  // Keep the latest callbacks without restarting the export when the parent re-renders.
  const callbacks = useRef({ onProgress, onDone });
  useEffect(() => {
    callbacks.current = { onProgress, onDone };
  });

  useEffect(() => {
    if (started.current) return; // React StrictMode runs effects twice in dev: export once.
    started.current = true;
    (async () => {
      try {
        const [{ domToJpeg }, { jsPDF }] = await Promise.all([import("modern-screenshot"), import("jspdf")]);
        await document.fonts?.ready;
        const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
        const margin = 8;
        const gutter = 10; // space between the two sheets; the cut line runs down its middle
        const pageW = pdf.internal.pageSize.getWidth();
        const pageH = pdf.internal.pageSize.getHeight();
        const slotW = (pageW - margin * 2 - gutter) / 2;
        const slotH = pageH - margin * 2;
        const list = nodes.current.slice(0, sheets.length);
        for (let i = 0; i < list.length; i++) {
          const node = list[i];
          if (!node) continue;
          // Widen the sheet until it is no taller (relative to its width) than its half of the page.
          const holder = node.parentElement;
          if (holder) {
            let width = BULK_SHEET_WIDTH_PX;
            holder.style.width = `${width}px`;
            while (node.offsetHeight / node.offsetWidth > slotH / slotW && width < BULK_SHEET_MAX_WIDTH_PX) {
              width += 40;
              holder.style.width = `${width}px`;
            }
          }
          const slot = i % 2;
          if (i > 0 && slot === 0) pdf.addPage();
          if (slot === 0 && i + 1 < list.length) {
            // Dashed cut line between the two sheets.
            pdf.setDrawColor(180);
            pdf.setLineDashPattern([2, 2], 0);
            pdf.line(pageW / 2, margin, pageW / 2, pageH - margin);
            pdf.setLineDashPattern([], 0);
          }
          // JPEG keeps a large branch's PDF small; scale 2 keeps the text sharp.
          const img = await domToJpeg(node, { scale: 2, quality: 0.92, backgroundColor: "#ffffff" });
          const ratio = node.offsetHeight / node.offsetWidth;
          const w = Math.min(slotW, slotH / ratio);
          const x = margin + slot * (slotW + gutter) + (slotW - w) / 2;
          pdf.addImage(img, "JPEG", x, margin, w, w * ratio);
          callbacks.current.onProgress?.(i + 1, list.length);
        }
        pdf.save(fileName);
        callbacks.current.onDone();
      } catch (err) {
        callbacks.current.onDone(err ?? new Error("Export failed"));
      }
    })();
  }, [sheets, fileName]);

  return (
    // Off-screen (not display:none) so the browser lays the sheets out and they can be captured.
    <div aria-hidden className="pointer-events-none fixed left-[-10000px] top-0">
      {sheets.map((s, i) => (
        <div key={s.employee.id} className="mb-4" style={{ width: BULK_SHEET_WIDTH_PX }}>
          <PaySheet
            ref={(el) => {
              nodes.current[i] = el;
            }}
            className="payslip-compact"
            employee={s.employee}
            branch={s.branch}
            record={s.record}
            employeeTypeName={s.employeeTypeName}
            periodLabel={periodLabel}
          />
        </div>
      ))}
    </div>
  );
};
