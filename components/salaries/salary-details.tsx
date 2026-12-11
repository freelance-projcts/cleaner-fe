"use client";

import { EditOutlined, PrinterOutlined } from "@ant-design/icons";
import { Button, Descriptions, Modal } from "antd";

import { COMPANY } from "@/constants/company";
import {
  calculateSalary,
  formatLKR,
  type SalaryBranch,
  type SalaryEmployee,
  type SalaryRecord,
} from "@/lib/mock/salaries";

const Line = ({ label, detail, value }: { label: string; detail: string; value: number }) => (
  <div className="flex justify-between gap-3 px-4 py-2.5 text-sm">
    <span className="text-zinc-600">
      {label}
      <span className="block text-xs text-zinc-400">{detail}</span>
    </span>
    <span className="self-center tabular-nums text-zinc-900">{formatLKR(value)}</span>
  </div>
);

const Breakdown = ({ record }: { record: SalaryRecord }) => {
  const s = calculateSalary(record.dailyRate, record);
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200">
      <div className="divide-y divide-zinc-100">
        <Line
          label="Worked days"
          detail={`${record.workedDays} days × ${formatLKR(record.dailyRate)}`}
          value={s.normalPay}
        />
        <Line
          label="Worked poya days"
          detail={`${record.poyaDays} days × ${formatLKR(s.poyaRate)} (basic × 0.5)`}
          value={s.poyaPay}
        />
        <Line
          label="Extra poya days"
          detail={`${record.extraPoyaDays} days × ${formatLKR(s.extraPoyaRate)} (basic × 1.5)`}
          value={s.extraPoyaPay}
        />
        <Line
          label="Worked Sundays"
          detail={`${record.sundayDays} days × ${formatLKR(s.sundayRate)} (basic × 1.5)`}
          value={s.sundayPay}
        />
        <Line
          label="Worked mercantile holidays"
          detail={`${record.mercantileDays} days × ${formatLKR(s.mercantileRate)} (basic)`}
          value={s.mercantilePay}
        />
        <Line
          label="Company holidays"
          detail={`${record.companyHolidayDays} days × ${formatLKR(s.companyHolidayRate)} (basic)`}
          value={s.companyHolidayPay}
        />
        <Line
          label="Night shift days"
          detail={`${record.nightShiftDays} days × ${formatLKR(s.nightShiftRate)} (basic ÷ 2)`}
          value={s.nightShiftPay}
        />
        <div className="flex justify-between gap-3 bg-zinc-50 px-4 py-2.5 text-sm font-semibold">
          <span>Gross salary</span>
          <span className="tabular-nums">{formatLKR(s.dayPay)}</span>
        </div>
        <div className="flex justify-between gap-3 px-4 py-2.5 text-sm">
          <span className="text-zinc-600">
            EPF deduction
            <span className="block text-xs text-zinc-400">8% of gross salary</span>
          </span>
          <span className="self-center tabular-nums text-red-600">- {formatLKR(s.epf)}</span>
        </div>
        <div className="flex justify-between gap-3 bg-zinc-50 px-4 py-2.5 text-sm font-semibold">
          <span>Salary after EPF</span>
          <span className="tabular-nums">{formatLKR(s.afterEpf)}</span>
        </div>
        <Line
          label="Worked leave days"
          detail={`${record.leaveDays} days × ${formatLKR(s.leaveRate)} (basic)`}
          value={s.leavePay}
        />
        <Line
          label="Deep cleaning days"
          detail={`${record.deepCleaningDays} days × ${formatLKR(s.deepCleaningRate)} (basic × 2.5)`}
          value={s.deepCleaningPay}
        />
        <Line
          label="OT1"
          detail={`${record.ot1Hours} hours × ${formatLKR(s.ot1Rate)} (basic ÷ 8 × 1.5)`}
          value={s.ot1Pay}
        />
        <Line
          label="OT2"
          detail={`${record.ot2Hours} hours × ${formatLKR(s.ot2Rate)} (basic ÷ 8 × 2)`}
          value={s.ot2Pay}
        />
        <Line label="Incentive" detail="Fixed amount" value={s.incentive} />
        <Line label="Allowance" detail="Fixed amount" value={s.allowance} />
        <Line label="Arrears" detail="Fixed amount" value={s.arrears} />
        <Line label="Bypart" detail="Fixed amount" value={s.bypart} />
        <div className="flex justify-between gap-3 bg-zinc-50 px-4 py-2.5 text-sm font-semibold">
          <span>Total earnings</span>
          <span className="tabular-nums">{formatLKR(s.totalBeforeDeductions)}</span>
        </div>
        {(
          [
            ["Welfare", record.welfareDeduction],
            ["Advance", record.advanceDeduction],
            ["Shantha Stores", record.shanthaStoresDeduction],
            ["Singer", record.singerDeduction],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 px-4 py-2.5 text-sm">
            <span className="text-zinc-600">{label}</span>
            <span className={`tabular-nums ${value ? "text-red-600" : "text-zinc-400"}`}>- {formatLKR(value)}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between bg-ink px-5 py-4 text-white">
        <span className="text-sm font-medium text-white/70">Net salary</span>
        <span className="font-display text-2xl font-bold tabular-nums">{formatLKR(s.netSalary)}</span>
      </div>
      <div className="bg-zinc-50 px-4 py-3 text-sm">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">
          Company contributions (not added to salary)
        </p>
        <div className="flex justify-between text-zinc-600">
          <span>Employer EPF 12% of gross ({formatLKR(s.dayPay)})</span>
          <span className="tabular-nums">{formatLKR(s.epfEmployer)}</span>
        </div>
        <div className="mt-1 flex justify-between text-zinc-600">
          <span>Employer ETF 3% of gross ({formatLKR(s.dayPay)})</span>
          <span className="tabular-nums">{formatLKR(s.etfEmployer)}</span>
        </div>
      </div>
    </div>
  );
};

type DetailsModalProps = {
  open: boolean;
  employee: SalaryEmployee | null;
  branch: SalaryBranch | null;
  record: SalaryRecord | null;
  periodLabel: string;
  onClose: () => void;
};

export const SalaryViewModal = ({
  open,
  employee,
  branch,
  record,
  periodLabel,
  onClose,
  onEdit,
}: DetailsModalProps & { onEdit: () => void }) => (
  <Modal
    title="Salary details"
    open={open}
    onCancel={onClose}
    width="35rem"
    centered
    destroyOnHidden
    footer={
      <div className="flex justify-end gap-2">
        <Button onClick={onClose}>Close</Button>
        <Button type="primary" icon={<EditOutlined />} onClick={onEdit}>
          Edit
        </Button>
      </div>
    }
  >
    {employee && record ? (
      <>
        <Descriptions
          size="small"
          column={{ xs: 1, sm: 2 }}
          className="!mb-5"
          items={[
            { label: "Name", children: employee.name },
            { label: "Designation", children: employee.designation },
            { label: "EPF No", children: employee.epfNo },
            { label: "Service No", children: employee.serviceNo },
            { label: "Branch", children: branch?.name },
            { label: "Period", children: periodLabel },
            { label: "Last updated", children: new Date(record.updatedAt).toLocaleString() },
          ]}
        />
        <Breakdown record={record} />
      </>
    ) : null}
  </Modal>
);

/** Printable pay sheet. The print CSS in globals.css prints only `.payslip-print`. */
export const PaySheetModal = ({ open, employee, branch, record, periodLabel, onClose }: DetailsModalProps) => (
  <Modal
    title="Pay sheet"
    open={open}
    onCancel={onClose}
    width="40rem"
    centered
    destroyOnHidden
    footer={
      <div className="flex justify-end gap-2">
        <Button onClick={onClose}>Close</Button>
        <Button type="primary" icon={<PrinterOutlined />} onClick={() => window.print()}>
          Print / Save as PDF
        </Button>
      </div>
    }
  >
    {employee && record ? (
      <div className="payslip-print rounded-xl border border-zinc-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-4">
          <div>
            <p className="font-display text-xl font-bold text-zinc-900">{COMPANY.name}</p>
            <p className="text-xs text-zinc-500">
              {COMPANY.address.line1}, {COMPANY.address.city}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold uppercase tracking-wide text-brand">Pay sheet</p>
            <p className="text-sm text-zinc-700">{periodLabel}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-1 py-4 text-sm sm:grid-cols-3">
          {[
            ["Employee", employee.name],
            ["Designation", employee.designation],
            ["Branch", branch?.name ?? "-"],
            ["EPF No", employee.epfNo],
            ["Service No", employee.serviceNo],
            ["Period", periodLabel],
          ].map(([k, v]) => (
            <div key={k}>
              <p className="text-[0.6875rem] text-zinc-400">{k}</p>
              <p className="font-medium text-zinc-800">{v}</p>
            </div>
          ))}
        </div>

        <Breakdown record={record} />

        <div className="mt-10 grid grid-cols-2 gap-10 text-center text-xs text-zinc-500">
          <div className="border-t border-zinc-300 pt-2">Prepared by</div>
          <div className="border-t border-zinc-300 pt-2">Employee signature</div>
        </div>
        <p className="mt-6 text-center text-[0.625rem] text-zinc-400">
          Generated {new Date().toLocaleString()} · Computer-generated pay sheet
        </p>
      </div>
    ) : null}
  </Modal>
);
