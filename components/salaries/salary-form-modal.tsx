"use client";

import { Button, Form, InputNumber, Modal } from "antd";
import { useEffect } from "react";

import { calculateSalary, formatLKR, type SalaryEmployee, type SalaryInput, type SalaryRecord } from "@/lib/mock/salaries";

const moneyFormatter = (v: number | string | undefined) => `${v ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const moneyParser = (v: string | undefined) => Number((v ?? "").replace(/,/g, "")) as unknown as 0;

type SalaryFormModalProps = {
  open: boolean;
  employee: SalaryEmployee | null;
  /** Existing record when editing, null when adding. */
  record: SalaryRecord | null;
  /** Current BASIC_SALARY (per day) from System Configs. */
  dailyRate: number;
  periodLabel: string;
  onClose: () => void;
  onSubmit: (values: SalaryInput) => void;
};

export const SalaryFormModal = ({
  open,
  employee,
  record,
  dailyRate,
  periodLabel,
  onClose,
  onSubmit,
}: SalaryFormModalProps) => {
  const [form] = Form.useForm<SalaryInput>();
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
  const ot1Hours = Form.useWatch("ot1Hours", form) ?? 0;
  const ot2Hours = Form.useWatch("ot2Hours", form) ?? 0;
  const s = calculateSalary(dailyRate, { workedDays, poyaDays, extraPoyaDays, sundayDays, leaveDays, mercantileDays, companyHolidayDays, deepCleaningDays, nightShiftDays, incentive, allowance, arrears, bypart, welfareDeduction, advanceDeduction, shanthaStoresDeduction, singerDeduction, ot1Hours, ot2Hours });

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
            ot1Hours: record.ot1Hours,
            ot2Hours: record.ot2Hours,
          }
        : { poyaDays: 0, extraPoyaDays: 0, sundayDays: 0, leaveDays: 0, mercantileDays: 0, companyHolidayDays: 0, deepCleaningDays: 0, nightShiftDays: 0, incentive: 0, allowance: 0, arrears: 0, bypart: 0, welfareDeduction: 0, advanceDeduction: 0, shanthaStoresDeduction: 0, singerDeduction: 0, ot1Hours: 0, ot2Hours: 0 });
  }, [open, record, form]);

  return (
    <Modal
      title={
        <div>
          <p>{isEdit ? "Edit salary details" : "Add salary details"}</p>
          {employee ? (
            <p className="text-xs font-normal text-zinc-500">
              {employee.name} · {employee.epfNo} · {periodLabel}
            </p>
          ) : null}
        </div>
      }
      open={open}
      onCancel={onClose}
      width="53.75rem" // 860px at 100%; rem so it grows with the text-size setting
      destroyOnHidden
      centered
      footer={
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="primary" onClick={form.submit}>
            {isEdit ? "Save changes" : "Add salary"}
          </Button>
        </div>
      }
    >
      <div className="mt-4 grid gap-6 md:grid-cols-[1fr_21.25rem]">
        {/* Left: inputs */}
        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          onFinish={(values) =>
            onSubmit({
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
              ot1Hours: values.ot1Hours ?? 0,
              ot2Hours: values.ot2Hours ?? 0,
            })
          }
        >
          <div className="grid grid-cols-2 gap-x-3">
            <Form.Item label="Basic salary (per day)" extra="From System Configs">
              <InputNumber className="!w-full" value={dailyRate} disabled prefix="Rs." precision={2} />
            </Form.Item>
            <Form.Item
              name="workedDays"
              label="Worked days"
              rules={[{ required: true, message: "Required." }]}
            >
              <InputNumber className="!w-full" min={0} max={31} precision={0} placeholder="e.g. 26" autoFocus />
            </Form.Item>

            <Form.Item
              name="poyaDays"
              label="Worked poya days"
              extra={`${formatLKR(s.poyaRate)} / day (× 0.5)`}
              rules={[{ required: true, message: "Enter 0 if none." }]}
            >
              <InputNumber className="!w-full" min={0} max={5} precision={0} />
            </Form.Item>
            <Form.Item
              name="extraPoyaDays"
              label="Extra poya days"
              extra={`${formatLKR(s.extraPoyaRate)} / day (× 1.5), in gross`}
              rules={[{ required: true, message: "Enter 0 if none." }]}
            >
              <InputNumber className="!w-full" min={0} max={5} precision={0} />
            </Form.Item>
            <Form.Item
              name="sundayDays"
              label="Worked Sundays"
              extra={`${formatLKR(s.sundayRate)} / day (× 1.5)`}
              rules={[{ required: true, message: "Enter 0 if none." }]}
            >
              <InputNumber className="!w-full" min={0} max={5} precision={0} />
            </Form.Item>
            <Form.Item
              name="deepCleaningDays"
              label="Deep cleaning days"
              extra={`${formatLKR(s.deepCleaningRate)} / day (× 2.5), added after EPF`}
              rules={[{ required: true, message: "Enter 0 if none." }]}
            >
              <InputNumber className="!w-full" min={0} max={31} precision={0} />
            </Form.Item>

            <Form.Item
              name="mercantileDays"
              label="Worked mercantile holidays"
              extra={`${formatLKR(s.mercantileRate)} / day (basic), in gross`}
              rules={[{ required: true, message: "Enter 0 if none." }]}
            >
              <InputNumber className="!w-full" min={0} max={10} precision={0} />
            </Form.Item>
            <Form.Item
              name="companyHolidayDays"
              label="Company holidays"
              extra={`${formatLKR(s.companyHolidayRate)} / day (basic), in gross`}
              rules={[{ required: true, message: "Enter 0 if none." }]}
            >
              <InputNumber className="!w-full" min={0} max={31} precision={0} />
            </Form.Item>
            <Form.Item
              name="leaveDays"
              label="Worked leave days"
              extra={`${formatLKR(s.leaveRate)} / day (basic), added after EPF`}
              rules={[{ required: true, message: "Enter 0 if none." }]}
            >
              <InputNumber className="!w-full" min={0} max={31} precision={0} />
            </Form.Item>

            <Form.Item
              name="ot1Hours"
              label="OT1 hours"
              extra={`${formatLKR(s.ot1Rate)} / hour (÷ 8 × 1.5)`}
              rules={[{ required: true, message: "Enter 0 if none." }]}
            >
              <InputNumber className="!w-full" min={0} max={300} precision={1} step={0.5} />
            </Form.Item>
            <Form.Item
              name="ot2Hours"
              label="OT2 hours"
              extra={`${formatLKR(s.ot2Rate)} / hour (÷ 8 × 2)`}
              rules={[{ required: true, message: "Enter 0 if none." }]}
            >
              <InputNumber className="!w-full" min={0} max={300} precision={1} step={0.5} />
            </Form.Item>

            <Form.Item
              name="nightShiftDays"
              label="Night shift days"
              extra={`${formatLKR(s.nightShiftRate)} / day (basic ÷ 2), in gross`}
              rules={[{ required: true, message: "Enter 0 if none." }]}
            >
              <InputNumber className="!w-full" min={0} max={31} precision={0} />
            </Form.Item>
            <Form.Item
              name="incentive"
              label="Incentive"
              extra="Added after EPF"
              rules={[{ required: true, message: "Enter 0 if none." }]}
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
                ["allowance", "Allowance"],
                ["arrears", "Arrears"],
                ["bypart", "Bypart"],
              ] as const
            ).map(([name, label]) => (
              <Form.Item
                key={name}
                name={name}
                label={label}
                extra="Added after EPF"
                rules={[{ required: true, message: "Enter 0 if none." }]}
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
            Deductions
          </p>
          <div className="grid grid-cols-2 gap-x-3 gap-y-3">
            {(
              [
                ["welfareDeduction", "Welfare"],
                ["advanceDeduction", "Advance"],
                ["shanthaStoresDeduction", "Shantha Stores"],
                ["singerDeduction", "Singer"],
              ] as const
            ).map(([name, label]) => (
              <Form.Item
                key={name}
                name={name}
                label={label}
                rules={[{ required: true, message: "Enter 0 if none." }]}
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
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Calculation</p>
          <div className="flex justify-between text-zinc-600">
            <span>
              {workedDays} days × {formatLKR(dailyRate)}
            </span>
            <span className="tabular-nums">{formatLKR(s.normalPay)}</span>
          </div>
          <div className="mt-1 flex justify-between text-zinc-600">
            <span>
              {poyaDays} poya × {formatLKR(s.poyaRate)}
            </span>
            <span className="tabular-nums">{formatLKR(s.poyaPay)}</span>
          </div>
          <div className="mt-1 flex justify-between text-zinc-600">
            <span>
              {extraPoyaDays} extra poya × {formatLKR(s.extraPoyaRate)}
            </span>
            <span className="tabular-nums">{formatLKR(s.extraPoyaPay)}</span>
          </div>
          <div className="mt-1 flex justify-between text-zinc-600">
            <span>
              {sundayDays} Sundays × {formatLKR(s.sundayRate)}
            </span>
            <span className="tabular-nums">{formatLKR(s.sundayPay)}</span>
          </div>
          <div className="mt-1 flex justify-between text-zinc-600">
            <span>
              {mercantileDays} mercantile × {formatLKR(s.mercantileRate)}
            </span>
            <span className="tabular-nums">{formatLKR(s.mercantilePay)}</span>
          </div>
          <div className="mt-1 flex justify-between text-zinc-600">
            <span>
              {companyHolidayDays} company holidays × {formatLKR(s.companyHolidayRate)}
            </span>
            <span className="tabular-nums">{formatLKR(s.companyHolidayPay)}</span>
          </div>
          <div className="mt-1 flex justify-between text-zinc-600">
            <span>
              {nightShiftDays} night shifts × {formatLKR(s.nightShiftRate)}
            </span>
            <span className="tabular-nums">{formatLKR(s.nightShiftPay)}</span>
          </div>
          <div className="mt-2 flex justify-between border-t border-zinc-200 pt-2 font-medium text-zinc-800">
            <span>Gross salary</span>
            <span className="tabular-nums">{formatLKR(s.dayPay)}</span>
          </div>
          <div className="mt-1 flex justify-between text-zinc-600">
            <span>EPF (8% of gross)</span>
            <span className="tabular-nums text-red-600">- {formatLKR(s.epf)}</span>
          </div>
          <div className="mt-2 flex justify-between border-t border-zinc-200 pt-2 font-medium text-zinc-800">
            <span>Salary after EPF</span>
            <span className="tabular-nums">{formatLKR(s.afterEpf)}</span>
          </div>
          <div className="mt-1 flex justify-between text-zinc-600">
            <span>
              + {leaveDays} leave days × {formatLKR(s.leaveRate)}
            </span>
            <span className="tabular-nums">{formatLKR(s.leavePay)}</span>
          </div>
          <div className="mt-1 flex justify-between text-zinc-600">
            <span>
              + {deepCleaningDays} deep cleaning × {formatLKR(s.deepCleaningRate)}
            </span>
            <span className="tabular-nums">{formatLKR(s.deepCleaningPay)}</span>
          </div>
          <div className="mt-1 flex justify-between text-zinc-600">
            <span>
              + OT1 {ot1Hours} h × {formatLKR(s.ot1Rate)}
            </span>
            <span className="tabular-nums">{formatLKR(s.ot1Pay)}</span>
          </div>
          <div className="mt-1 flex justify-between text-zinc-600">
            <span>
              + OT2 {ot2Hours} h × {formatLKR(s.ot2Rate)}
            </span>
            <span className="tabular-nums">{formatLKR(s.ot2Pay)}</span>
          </div>
          <div className="mt-1 flex justify-between text-zinc-600">
            <span>+ Incentive</span>
            <span className="tabular-nums">{formatLKR(s.incentive)}</span>
          </div>
          {(
            [
              ["Allowance", s.allowance],
              ["Arrears", s.arrears],
              ["Bypart", s.bypart],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="mt-1 flex justify-between text-zinc-600">
              <span>+ {label}</span>
              <span className="tabular-nums">{formatLKR(value)}</span>
            </div>
          ))}
          <div className="mt-2 flex justify-between border-t border-zinc-200 pt-2 font-medium text-zinc-800">
            <span>Total earnings</span>
            <span className="tabular-nums">{formatLKR(s.totalBeforeDeductions)}</span>
          </div>
          {(
            [
              ["Welfare", welfareDeduction],
              ["Advance", advanceDeduction],
              ["Shantha Stores", shanthaStoresDeduction],
              ["Singer", singerDeduction],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="mt-1 flex justify-between text-zinc-600">
              <span>- {label}</span>
              <span className="tabular-nums text-red-600">- {formatLKR(value)}</span>
            </div>
          ))}
          <div className="mt-3 flex items-center justify-between rounded-lg bg-ink px-3 py-2.5 text-white">
            <span className="text-sm font-medium text-white/70">Net salary</span>
            <span className="font-display text-lg font-bold tabular-nums">{formatLKR(s.netSalary)}</span>
          </div>
          <div className="mt-3 border-t border-dashed border-zinc-300 pt-2 text-xs text-zinc-500">
            <p className="mb-1 font-semibold uppercase tracking-wide">Company side (not added to salary)</p>
            <div className="flex justify-between">
              <span>Employer EPF 12% of gross</span>
              <span className="tabular-nums">{formatLKR(s.epfEmployer)}</span>
            </div>
            <div className="mt-0.5 flex justify-between">
              <span>Employer ETF 3% of gross</span>
              <span className="tabular-nums">{formatLKR(s.etfEmployer)}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
