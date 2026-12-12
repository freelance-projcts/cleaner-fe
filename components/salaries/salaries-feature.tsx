"use client";

import {
  ApartmentOutlined,
  ArrowLeftOutlined,
  CheckCircleFilled,
  EditOutlined,
  EyeOutlined,
  FileTextOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { Alert, App, Button, DatePicker, Input, Spin, Table, Tag, Tooltip, type TableProps } from "antd";
import Link from "next/link";
import dayjs, { type Dayjs } from "dayjs";
import { useMemo, useState } from "react";

import { PaySheetModal, SalaryViewModal } from "./salary-details";
import { SalaryFormModal } from "./salary-form-modal";
import { PageHeader, Panel } from "@/components/common/page-header";
import ROUTES from "@/constants/routes";
import { showTotal } from "@/lib/format";
import { useBasicSalary } from "@/lib/hooks/use-basic-salary";
import {
  buildMockSalaries,
  calculateSalary,
  formatLKR,
  MOCK_BRANCHES,
  MOCK_EMPLOYEES,
  type SalaryEmployee,
  type SalaryInput,
  type SalaryRecord,
} from "@/lib/mock/salaries";

type Row = SalaryEmployee & { record: SalaryRecord | null; netSalary: number | null };
type ModalKind = "form" | "view" | "paysheet" | null;

const key = (period: string, employeeId: string) => `${period}:${employeeId}`;

const seed = (period: string, dailyRate: number) =>
  Object.fromEntries(buildMockSalaries(period, dailyRate).map((r) => [key(period, r.employeeId), r]));

export const SalariesFeature = () => {
  const { message } = App.useApp();
  const { rate, isLoading: rateLoading, isError: rateError, refetch: refetchRate } = useBasicSalary();
  const dailyRate = rate ?? 0;

  const [period, setPeriod] = useState<Dayjs>(dayjs().startOf("month"));
  const periodKey = period.format("YYYY-MM");
  const periodLabel = period.format("MMMM YYYY");

  // Mock "database": sample records for every month, plus whatever the user adds/edits (overrides).
  const [edits, setEdits] = useState<Record<string, SalaryRecord>>({});
  const records = useMemo(
    () => ({ ...(rate ? seed(periodKey, rate) : {}), ...edits }),
    [rate, periodKey, edits]
  );

  const [branchId, setBranchId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<ModalKind>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const changePeriod = (value: Dayjs | null) => {
    if (!value) return;
    setPeriod(value.startOf("month"));
  };

  const rowsFor = (bId: string): Row[] =>
    MOCK_EMPLOYEES.filter((e) => e.branchId === bId).map((e) => {
      const record = records[key(periodKey, e.id)] ?? null;
      return { ...e, record, netSalary: record ? calculateSalary(record.dailyRate, record).netSalary : null };
    });

  const branchStats = useMemo(
    () =>
      MOCK_BRANCHES.map((b) => {
        const rows = rowsFor(b.id);
        const done = rows.filter((r) => r.record);
        return {
          branch: b,
          employees: rows.length,
          completed: done.length,
          total: done.reduce((sum, r) => sum + (r.netSalary ?? 0), 0),
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [records]
  );

  const branch = MOCK_BRANCHES.find((b) => b.id === branchId) ?? null;
  const allRows = branchId ? rowsFor(branchId) : [];
  const q = search.trim().toLowerCase();
  const rows = q
    ? allRows.filter((r) => [r.name, r.epfNo, r.serviceNo].some((v) => v.toLowerCase().includes(q)))
    : allRows;

  const active = allRows.find((r) => r.id === activeId) ?? null;
  const open = (kind: ModalKind, row: Row) => {
    setActiveId(row.id);
    setModal(kind);
  };
  const close = () => setModal(null);

  const save = (values: SalaryInput) => {
    if (!active) return;
    const isEdit = !!active.record;
    setEdits((prev) => ({
      ...prev,
      [key(periodKey, active.id)]: {
        ...values,
        dailyRate,
        employeeId: active.id,
        period: periodKey,
        updatedAt: new Date().toISOString(),
      },
    }));
    message.success(`Salary ${isEdit ? "updated" : "added"} for ${active.name} (${periodLabel}).`);
    close();
  };

  const columns: TableProps<Row>["columns"] = [
    { title: "EPF No", dataIndex: "epfNo", key: "epfNo", sorter: (a, b) => a.epfNo.localeCompare(b.epfNo) },
    {
      title: "Service No",
      dataIndex: "serviceNo",
      key: "serviceNo",
      sorter: (a, b) => a.serviceNo.localeCompare(b.serviceNo),
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (_, r) => (
        <div className="min-w-40">
          <p className="font-medium text-zinc-900">{r.name}</p>
          <p className="text-xs text-zinc-500">{r.designation}</p>
        </div>
      ),
    },
    {
      title: "Final Salary",
      key: "netSalary",
      align: "right",
      sorter: (a, b) => (a.netSalary ?? -1) - (b.netSalary ?? -1),
      render: (_, r) =>
        r.netSalary === null ? (
          <Tag color="orange" variant="filled">
            Not added
          </Tag>
        ) : (
          <span className="font-semibold tabular-nums text-zinc-900">{formatLKR(r.netSalary)}</span>
        ),
    },
    {
      title: "Action",
      key: "action",
      fixed: "right",
      align: "center",
      render: (_, r) => {
        const formLabel = r.record ? "Edit salary" : "Add salary details";
        const needsRecord = "Add salary details first";
        return (
          <div className="flex items-center justify-center gap-1">
            <Tooltip title={rate ? formLabel : "Set BASIC_SALARY in System Configs first"}>
              <Button
                type="text"
                icon={r.record ? <EditOutlined /> : <PlusOutlined className="!text-brand" />}
                aria-label={formLabel}
                disabled={!rate}
                onClick={() => open("form", r)}
              />
            </Tooltip>
            <Tooltip title={r.record ? "View salary" : needsRecord}>
              <Button
                type="text"
                icon={<EyeOutlined />}
                aria-label="View salary"
                disabled={!r.record}
                onClick={() => open("view", r)}
              />
            </Tooltip>
            <Tooltip title={r.record ? "Pay sheet" : needsRecord}>
              <Button
                type="text"
                icon={<FileTextOutlined />}
                aria-label="Pay sheet"
                disabled={!r.record}
                onClick={() => open("paysheet", r)}
              />
            </Tooltip>
          </div>
        );
      },
    },
  ];

  const selectedStats = branchStats.find((s) => s.branch.id === branchId);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Cleaning Staff Salary"
        description="Pick a branch, then add, review and print each cleaner's salary for the month."
        actions={
          <DatePicker
            picker="month"
            allowClear={false}
            value={period}
            onChange={changePeriod}
            format="MMMM YYYY"
            disabledDate={(d) => d.isAfter(dayjs(), "month")}
            className="!w-48"
          />
        }
      />

      <Alert
        type="info"
        showIcon
        title="Preview with sample data"
        description="Salary isn't connected to the backend yet. Changes are kept only until you reload the page."
      />

      {rateLoading ? (
        <Spin size="small" />
      ) : rate ? (
        <p className="text-sm text-zinc-600">
          Basic salary per day: <span className="font-semibold text-zinc-900">{formatLKR(rate)}</span>{" "}
          <span className="text-zinc-400">(from System Configs · BASIC_SALARY)</span>
        </p>
      ) : (
        <Alert
          type="warning"
          showIcon
          title="Basic salary is not set"
          description={
            <>
              {rateError ? "Could not load System Configs. " : null}
              Add a NUMBER config with key <code>BASIC_SALARY</code> in{" "}
              <Link href={ROUTES.SYSTEM_CONFIGS}>System Configs</Link> to enter salaries.{" "}
              <a onClick={() => refetchRate()}>Retry</a>
            </>
          }
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {branchStats.map(({ branch: b, employees, completed, total }) => {
          const selected = b.id === branchId;
          const pct = employees ? Math.round((completed / employees) * 100) : 0;
          return (
            <button
              type="button"
              key={b.id}
              onClick={() => {
                setBranchId(b.id);
                setSearch("");
              }}
              aria-pressed={selected}
              className={[
                "relative cursor-pointer rounded-2xl border bg-white p-5 text-left transition-all",
                selected
                  ? "border-brand ring-2 ring-brand/15"
                  : "border-zinc-200 hover:border-zinc-300 hover:shadow-sm",
              ].join(" ")}
            >
              {selected ? <CheckCircleFilled className="absolute right-4 top-4 !text-brand" /> : null}
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-brand">
                <ApartmentOutlined style={{ fontSize: 18 }} />
              </span>
              <p className="mt-4 font-display font-semibold text-zinc-900">{b.name}</p>
              <p className="text-xs text-zinc-500">{b.city}</p>
              <div className="mt-4 flex items-end justify-between gap-2">
                <div>
                  <p className="text-[0.6875rem] text-zinc-400">Payroll · {period.format("MMM")}</p>
                  <p className="font-semibold tabular-nums text-zinc-900">{formatLKR(total)}</p>
                </div>
                <p className="text-xs text-zinc-500">
                  {completed}/{employees} done
                </p>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                <div
                  className={`h-full rounded-full ${pct === 100 ? "bg-emerald-500" : "bg-brand"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {branch ? (
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button type="text" icon={<ArrowLeftOutlined />} aria-label="Back to branches" onClick={() => setBranchId(null)} />
              <div>
                <p className="font-display text-lg font-semibold text-zinc-900">{branch.name}</p>
                <p className="text-xs text-zinc-500">
                  {periodLabel} · {selectedStats?.completed}/{selectedStats?.employees} salaries added · Total{" "}
                  {formatLKR(selectedStats?.total ?? 0)}
                </p>
              </div>
            </div>
            <Input
              allowClear
              prefix={<SearchOutlined className="text-zinc-400" />}
              placeholder="Search name, EPF, service no"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:!w-72"
            />
          </div>

          <div className="mt-5">
            <Table<Row>
              columns={columns}
              dataSource={rows}
              rowKey="id"
              scroll={{ x: "max-content" }}
              locale={{ emptyText: q ? "No employees match your search." : "No employees in this branch." }}
              pagination={{ pageSize: 10, showSizeChanger: true, showTotal: showTotal("employees"), hideOnSinglePage: false }}
            />
          </div>
        </Panel>
      ) : (
        <Panel className="py-12 text-center">
          <p className="font-medium text-zinc-700">Select a branch to see its staff</p>
          <p className="mt-1 text-sm text-zinc-500">Choose one of the branch cards above.</p>
        </Panel>
      )}

      <SalaryFormModal
        open={modal === "form"}
        employee={active}
        record={active?.record ?? null}
        dailyRate={dailyRate}
        periodLabel={periodLabel}
        onClose={close}
        onSubmit={save}
      />
      <SalaryViewModal
        open={modal === "view"}
        employee={active}
        branch={branch}
        record={active?.record ?? null}
        periodLabel={periodLabel}
        onClose={close}
        onEdit={() => setModal("form")}
      />
      <PaySheetModal
        open={modal === "paysheet"}
        employee={active}
        branch={branch}
        record={active?.record ?? null}
        periodLabel={periodLabel}
        onClose={close}
      />
    </div>
  );
};
