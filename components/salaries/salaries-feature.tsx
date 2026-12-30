"use client";

import {
  ApartmentOutlined,
  ArrowLeftOutlined,
  CheckCircleFilled,
  DownloadOutlined,
  EditOutlined,
  EyeOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, App, Button, DatePicker, Input, Spin, Table, Tag, Tooltip, type TableProps } from "antd";
import Link from "next/link";
import dayjs, { type Dayjs } from "dayjs";
import { useMemo, useState } from "react";

import { BulkPaySheetExport, type BulkPaySheet, PaySheetModal, SalaryStatusTag, SalaryViewModal } from "./salary-details";
import { SalaryFormModal } from "./salary-form-modal";
import { PageHeader, Panel } from "@/components/common/page-header";
import { QueryError } from "@/components/common/query-error";
import { COMPANY } from "@/constants/company";
import { PERMISSIONS } from "@/constants/permissions";
import ROUTES from "@/constants/routes";
import {
  getSalarySettings,
  getSalarySummary,
  listAllSalaries,
  listBranchSalaries,
  saveSalary,
  type SalaryRow,
  type SalarySettings,
  type SalaryStatus,
} from "@/lib/api/salaries";
import { errorMessage, showTotal } from "@/lib/format";
import { usePermissions } from "@/lib/hooks/use-permissions";
import { buildPayrollCsv, downloadCsv } from "@/lib/payroll-csv";
import { QUERY_KEYS } from "@/lib/query-keys";
import { calculateSalary, formatLKR, type SalaryInput, type SalaryRules, withoutDeepCleaning } from "@/lib/salary";

type ModalKind = "form" | "view" | "paysheet" | null;

/**
 * What a row's salary is calculated with: a completed salary keeps the rate
 * and rules it was completed with; anything else uses the current settings.
 * Returns a reason string instead when the salary can't be calculated.
 */
const calcBasisFor = (
  row: SalaryRow,
  settings: SalarySettings | undefined,
): { dailyRate: number; rules: SalaryRules } | string => {
  if (row.salary?.status === "COMPLETED") return { dailyRate: row.salary.dailyRate, rules: row.salary.rules };
  if (!settings) return "Loading salary settings...";
  if (!row.employee.employeeType) return "Set this employee's type on the Employees page first";
  if (!settings.rules) return "SALARY_RULES is missing in System Configs";
  const type = settings.employeeTypes.find((t) => t.code === row.employee.employeeType);
  if (!type) return `Employee type ${row.employee.employeeType} is no longer in EMPLOYEE_TYPES`;
  if (type.basicSalary === null) return `No basic salary set for "${type.name}" in EMPLOYEE_TYPES`;
  return { dailyRate: type.basicSalary, rules: settings.rules };
};

export const SalariesFeature = () => {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const { can, isSuperAdmin } = usePermissions();
  const canSave = can(PERMISSIONS.SALARIES_SAVE);
  const canSeeConfigs = can(PERMISSIONS.SYSTEM_CONFIGS_VIEW);

  const [period, setPeriod] = useState<Dayjs>(dayjs().startOf("month"));
  const periodKey = period.format("YYYY-MM");
  const periodLabel = period.format("MMMM YYYY");

  const [branchId, setBranchId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<ModalKind>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  /** Pay sheets being exported to one PDF (null when no export is running). */
  const [bulkExport, setBulkExport] = useState<{ sheets: BulkPaySheet[]; fileName: string } | null>(null);
  const [exportState, setExportState] = useState<{ loading: boolean; done: number; total: number }>({
    loading: false,
    done: 0,
    total: 0,
  });

  const settingsQuery = useQuery({ queryKey: [...QUERY_KEYS.salaries, "settings"], queryFn: getSalarySettings });
  const settings = settingsQuery.data;
  /** Display name for an employee type code (the code itself if it's no longer configured). */
  const typeName = (code: string | null | undefined) =>
    code ? (settings?.employeeTypes.find((t) => t.code === code)?.name ?? code) : null;

  const summaryQuery = useQuery({
    queryKey: [...QUERY_KEYS.salaries, "summary", periodKey],
    queryFn: () => getSalarySummary(periodKey),
    placeholderData: keepPreviousData,
  });

  const rowsQuery = useQuery({
    queryKey: [...QUERY_KEYS.salaries, "rows", periodKey, branchId],
    queryFn: () => listBranchSalaries(periodKey, branchId!),
    enabled: !!branchId,
  });

  const allRows = useMemo(() => rowsQuery.data ?? [], [rowsQuery.data]);
  const q = search.trim().toLowerCase();
  const rows = q
    ? allRows.filter((r) =>
        [r.employee.name, r.employee.epfNo, r.employee.serviceNo].some((v) => v.toLowerCase().includes(q)),
      )
    : allRows;

  const summaries = summaryQuery.data ?? [];
  const selected = summaries.find((s) => s.branch.id === branchId) ?? null;
  const active = allRows.find((r) => r.employee.id === activeId) ?? null;
  const activeBasis = active ? calcBasisFor(active, settings) : null;

  /** Why the signed-in user can't edit this row, or null when they can. */
  const editBlockedReason = (row: SalaryRow): string | null => {
    if (!canSave) return "You don't have permission to save salaries";
    if (row.salary?.status === "COMPLETED" && !isSuperAdmin) return "Completed - only a super admin can change it";
    const basis = calcBasisFor(row, settings);
    return typeof basis === "string" ? basis : null;
  };

  /** Only this month and last month can be picked. */
  const isPeriodAllowed = (d: Dayjs) => {
    const thisMonth = dayjs().startOf("month");
    return !d.isAfter(thisMonth, "month") && !d.isBefore(thisMonth.subtract(1, "month"), "month");
  };
  const changePeriod = (value: Dayjs | null) => {
    if (value && isPeriodAllowed(value)) setPeriod(value.startOf("month"));
  };
  const open = (kind: ModalKind, row: SalaryRow) => {
    setActiveId(row.employee.id);
    setModal(kind);
  };
  const close = () => setModal(null);

  const saveMutation = useMutation({
    mutationFn: ({ values, status }: { values: SalaryInput; status: SalaryStatus }) => {
      if (!active || !activeBasis || typeof activeBasis === "string") throw new Error("Nothing to save");
      return saveSalary(active.employee.id, periodKey, {
        ...values,
        status,
        dailyRate: activeBasis.dailyRate,
        calculation: calculateSalary(activeBasis.dailyRate, activeBasis.rules, values),
      });
    },
    onSuccess: (salary) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.salaries });
      message.success(
        `Salary ${salary.status === "COMPLETED" ? "completed" : "saved as draft"} for ${active?.employee.name} (${periodLabel}).`,
      );
      close();
    },
    onError: (err) => {
      message.error(errorMessage(err, "Could not save the salary."));
      // The rate or rules may have changed under us - refresh them for the next try.
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.salaries, "settings"] });
    },
  });

  /** Deep cleaning pay for a row's saved salary (null when there's no salary). */
  const deepCleaningPay = (row: SalaryRow) =>
    row.salary ? calculateSalary(row.salary.dailyRate, row.salary.rules, row.salary).deepCleaningPay : null;
  /** Net salary without deep cleaning - what the pay sheet and payroll show. */
  const netWithoutDeepCleaning = (row: SalaryRow) =>
    row.salary
      ? withoutDeepCleaning(calculateSalary(row.salary.dailyRate, row.salary.rules, row.salary)).netSalary
      : null;

  const columns: TableProps<SalaryRow>["columns"] = [
    {
      title: "EPF No",
      key: "epfNo",
      render: (_, r) => r.employee.epfNo,
      sorter: (a, b) => a.employee.epfNo.localeCompare(b.employee.epfNo),
    },
    {
      title: "Service No",
      key: "serviceNo",
      render: (_, r) => r.employee.serviceNo,
      sorter: (a, b) => a.employee.serviceNo.localeCompare(b.employee.serviceNo),
    },
    {
      title: "Name",
      key: "name",
      sorter: (a, b) => a.employee.name.localeCompare(b.employee.name),
      render: (_, r) => (
        <div className="min-w-40">
          <p className="font-medium text-zinc-900">{r.employee.name}</p>
          <p className="text-xs text-zinc-500">{typeName(r.employee.employeeType) ?? "No employee type"}</p>
        </div>
      ),
    },
    {
      title: "Status",
      key: "status",
      filters: [
        { text: "Not added", value: "NONE" },
        { text: "Draft", value: "DRAFT" },
        { text: "Completed", value: "COMPLETED" },
      ],
      onFilter: (value, r) => (r.salary?.status ?? "NONE") === value,
      render: (_, r) =>
        r.salary ? (
          <SalaryStatusTag status={r.salary.status} />
        ) : (
          <Tag color="orange" variant="filled">
            Not added
          </Tag>
        ),
    },
    {
      title: "Salary without deep cleaning",
      key: "netWithoutDeepCleaning",
      align: "right",
      sorter: (a, b) => (netWithoutDeepCleaning(a) ?? -1) - (netWithoutDeepCleaning(b) ?? -1),
      render: (_, r) => {
        const v = netWithoutDeepCleaning(r);
        return v === null ? <span className="text-zinc-400">-</span> : <span className="tabular-nums">{formatLKR(v)}</span>;
      },
    },
    {
      title: "Deep cleaning",
      key: "deepCleaningPay",
      align: "right",
      sorter: (a, b) => (deepCleaningPay(a) ?? -1) - (deepCleaningPay(b) ?? -1),
      render: (_, r) => {
        const v = deepCleaningPay(r);
        return v === null ? (
          <span className="text-zinc-400">-</span>
        ) : (
          <span className={`tabular-nums ${v ? "text-zinc-700" : "text-zinc-400"}`}>{formatLKR(v)}</span>
        );
      },
    },
    {
      title: "Final Salary",
      key: "netSalary",
      align: "right",
      sorter: (a, b) => (a.salary?.netSalary ?? -1) - (b.salary?.netSalary ?? -1),
      render: (_, r) =>
        r.salary ? (
          <span className="font-semibold tabular-nums text-zinc-900">{formatLKR(r.salary.netSalary)}</span>
        ) : (
          <span className="text-zinc-400">-</span>
        ),
    },
    {
      title: "Action",
      key: "action",
      fixed: "right",
      align: "center",
      render: (_, r) => {
        const blocked = editBlockedReason(r);
        const formLabel = r.salary
          ? r.salary.status === "COMPLETED"
            ? "Override completed salary"
            : "Edit salary"
          : "Add salary details";
        const needsRecord = "Add salary details first";
        return (
          <div className="flex items-center justify-center gap-1">
            {canSave ? (
              <Tooltip title={blocked ?? formLabel}>
                <Button
                  type="text"
                  icon={r.salary ? <EditOutlined /> : <PlusOutlined className="!text-brand" />}
                  aria-label={formLabel}
                  disabled={!!blocked}
                  onClick={() => open("form", r)}
                />
              </Tooltip>
            ) : null}
            <Tooltip title={r.salary ? "View salary" : needsRecord}>
              <Button
                type="text"
                icon={<EyeOutlined />}
                aria-label="View salary"
                disabled={!r.salary}
                onClick={() => open("view", r)}
              />
            </Tooltip>
            <Tooltip title={r.salary ? "Pay sheet" : needsRecord}>
              <Button
                type="text"
                icon={<FileTextOutlined />}
                aria-label="Pay sheet"
                disabled={!r.salary}
                onClick={() => open("paysheet", r)}
              />
            </Tooltip>
          </div>
        );
      },
    },
  ];

  const branch = selected?.branch ?? null;
  const savedCount = selected ? selected.completed + selected.drafts : 0;

  /** Every saved salary in the selected branch for the month, two pay sheets per A4 page. */
  const exportAllPaySheets = async () => {
    if (!branch) return;
    setExportState({ loading: true, done: 0, total: 0 });
    try {
      const items = await listAllSalaries({ branchId: branch.id, period: periodKey, sortBy: "name" });
      if (items.length === 0) {
        message.info(`No saved salaries in ${branch.name} for ${periodLabel}.`);
        setExportState({ loading: false, done: 0, total: 0 });
        return;
      }
      setExportState({ loading: true, done: 0, total: items.length });
      setBulkExport({
        sheets: items.map(({ employee, ...record }) => ({
          employee,
          branch: employee.branch,
          record,
          employeeTypeName: typeName(record.employeeType),
        })),
        // e.g. paysheets-Colombo-Branch-December-2026.pdf
        fileName: `paysheets-${branch.name.trim().replace(/[^\w-]+/g, "-")}-${periodLabel.replace(/\s+/g, "-")}.pdf`,
      });
    } catch (err) {
      message.error(errorMessage(err, "Could not load the salaries to export."));
      setExportState({ loading: false, done: 0, total: 0 });
    }
  };

  const [exportingPayroll, setExportingPayroll] = useState(false);

  /** Payroll register for the selected branch and month: every saved salary, all details, as CSV. */
  const exportPayrollCsv = async () => {
    if (!branch) return;
    setExportingPayroll(true);
    try {
      const items = await listAllSalaries({ branchId: branch.id, period: periodKey, sortBy: "name" });
      if (items.length === 0) {
        message.info(`No saved salaries in ${branch.name} for ${periodLabel}.`);
        return;
      }
      const csv = buildPayrollCsv({
        companyName: COMPANY.name,
        branchName: branch.name,
        periodLabel,
        rows: items.map(({ employee, ...record }) => ({
          employee,
          employeeTypeName: typeName(record.employeeType),
          record,
        })),
      });
      // e.g. payroll-Dambulla-December-2026.csv
      downloadCsv(csv, `payroll-${branch.name.trim().replace(/[^\w-]+/g, "-")}-${periodLabel.replace(/\s+/g, "-")}.csv`);
      message.success(`Exported payroll for ${items.length} employee${items.length === 1 ? "" : "s"} (${branch.name}, ${periodLabel}).`);
    } catch (err) {
      message.error(errorMessage(err, "Could not export the payroll."));
    } finally {
      setExportingPayroll(false);
    }
  };

  const finishExport = (error?: unknown) => {
    const count = bulkExport?.sheets.length ?? 0;
    setBulkExport(null);
    setExportState({ loading: false, done: 0, total: 0 });
    if (error) message.error("Could not create the pay sheets PDF. Please try again.");
    else message.success(`Downloaded ${count} pay sheet${count === 1 ? "" : "s"} for ${branch?.name} (${periodLabel}).`);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Cleaning Staff Salary"
        description="Pick a branch, then add, review and print each employee's salary for the month."
        actions={
          <DatePicker
            picker="month"
            allowClear={false}
            value={period}
            onChange={changePeriod}
            format="MMMM YYYY"
            disabledDate={(d) => !isPeriodAllowed(d)}
            className="!w-48"
          />
        }
      />

      {settingsQuery.isLoading ? (
        <Spin size="small" />
      ) : settingsQuery.isError ? (
        <QueryError
          title="Could not load the salary settings."
          error={settingsQuery.error}
          onRetry={() => settingsQuery.refetch()}
        />
      ) : settings && settings.problems.length > 0 ? (
        <Alert
          type="warning"
          showIcon
          title="Salary settings need attention"
          description={
            <>
              <ul className="list-disc pl-5">
                {settings.problems.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              {canSeeConfigs ? (
                <Link href={ROUTES.SYSTEM_CONFIGS}>Open System Configs</Link>
              ) : (
                "Ask an administrator to update System Configs."
              )}
            </>
          }
        />
      ) : settings ? (
        <p className="text-sm text-zinc-600">
          Basic salary per day:{" "}
          {settings.employeeTypes.map((t, i) => (
            <span key={t.code}>
              {i > 0 ? " · " : null}
              {t.name}{" "}
              <span className="font-semibold text-zinc-900">
                {t.basicSalary === null ? "not set" : formatLKR(t.basicSalary)}
              </span>
            </span>
          ))}{" "}
          <span className="text-zinc-400">(from System Configs · EMPLOYEE_TYPES)</span>
        </p>
      ) : null}

      {summaryQuery.isError ? (
        <QueryError title="Could not load branches." error={summaryQuery.error} onRetry={() => summaryQuery.refetch()} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryQuery.isLoading ? <Spin /> : null}
          {summaries.map(({ branch: b, employees, completed, drafts, totalNet }) => {
            const isSelected = b.id === branchId;
            const pct = employees ? Math.round((completed / employees) * 100) : 0;
            return (
              <button
                type="button"
                key={b.id}
                onClick={() => {
                  setBranchId(b.id);
                  setSearch("");
                }}
                aria-pressed={isSelected}
                className={[
                  "relative cursor-pointer rounded-2xl border bg-white p-5 text-left transition-all",
                  isSelected
                    ? "border-brand ring-2 ring-brand/15"
                    : "border-zinc-200 hover:border-zinc-300 hover:shadow-sm",
                ].join(" ")}
              >
                {isSelected ? <CheckCircleFilled className="absolute right-4 top-4 !text-brand" /> : null}
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-brand">
                  <ApartmentOutlined style={{ fontSize: 18 }} />
                </span>
                <p className="mt-4 font-display font-semibold text-zinc-900">{b.name}</p>
                <p className="text-xs text-zinc-500">{b.city}</p>
                <div className="mt-4 flex items-end justify-between gap-2">
                  <div>
                    <p className="text-[0.6875rem] text-zinc-400">Payroll · {period.format("MMM")}</p>
                    <p className="font-semibold tabular-nums text-zinc-900">{formatLKR(totalNet)}</p>
                  </div>
                  <p className="text-right text-xs text-zinc-500">
                    {completed}/{employees} completed
                    {drafts ? <span className="block text-blue-600">{drafts} draft</span> : null}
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
      )}

      {branch && selected ? (
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button
                type="text"
                icon={<ArrowLeftOutlined />}
                aria-label="Back to branches"
                onClick={() => setBranchId(null)}
              />
              <div>
                <p className="font-display text-lg font-semibold text-zinc-900">{branch.name}</p>
                <p className="text-xs text-zinc-500">
                  {periodLabel} · {selected.completed}/{selected.employees} completed
                  {selected.drafts ? `, ${selected.drafts} draft` : ""} · Total {formatLKR(selected.totalNet)}
                </p>
              </div>
            </div>
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <Input
                allowClear
                prefix={<SearchOutlined className="text-zinc-400" />}
                placeholder="Search name, EPF, service no"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full sm:!w-72"
              />
              <Tooltip title={savedCount ? "Two pay sheets per A4 page, as one PDF" : "No saved salaries this month"}>
                <Button
                  type="primary"
                  icon={<DownloadOutlined />}
                  loading={exportState.loading}
                  disabled={!savedCount}
                  onClick={exportAllPaySheets}
                >
                  {exportState.loading && exportState.total
                    ? `Exporting ${exportState.done}/${exportState.total}...`
                    : "Export all pay sheets"}
                </Button>
              </Tooltip>
              <Tooltip title={savedCount ? "Every salary detail for the month, as a CSV for Excel" : "No saved salaries this month"}>
                <Button
                  color="green"
                  variant="solid"
                  icon={<FileExcelOutlined />}
                  loading={exportingPayroll}
                  disabled={!savedCount}
                  onClick={exportPayrollCsv}
                >
                  Export payroll
                </Button>
              </Tooltip>
            </div>
          </div>

          <div className="mt-5">
            {rowsQuery.isError ? (
              <QueryError
                title="Could not load salaries."
                error={rowsQuery.error}
                onRetry={() => rowsQuery.refetch()}
              />
            ) : (
              <Table<SalaryRow>
                columns={columns}
                dataSource={rows}
                rowKey={(r) => r.employee.id}
                loading={rowsQuery.isFetching}
                scroll={{ x: "max-content" }}
                locale={{ emptyText: q ? "No employees match your search." : "No employees in this branch." }}
                pagination={{ pageSize: 10, showSizeChanger: true, showTotal: showTotal("employees") }}
              />
            )}
          </div>
        </Panel>
      ) : (
        <Panel className="py-12 text-center">
          <p className="font-medium text-zinc-700">Select a branch to see its staff</p>
          <p className="mt-1 text-sm text-zinc-500">Choose one of the branch cards above.</p>
        </Panel>
      )}

      {activeBasis && typeof activeBasis !== "string" ? (
        <SalaryFormModal
          open={modal === "form"}
          employee={active?.employee ?? null}
          employeeTypeName={typeName(active?.salary?.employeeType ?? active?.employee.employeeType)}
          record={active?.salary ?? null}
          dailyRate={activeBasis.dailyRate}
          rules={activeBasis.rules}
          periodLabel={periodLabel}
          onClose={close}
          onSubmit={(values, status) => saveMutation.mutate({ values, status })}
          submitting={saveMutation.isPending}
        />
      ) : null}
      <SalaryViewModal
        open={modal === "view"}
        employee={active?.employee ?? null}
        branch={branch}
        record={active?.salary ?? null}
        employeeTypeName={typeName(active?.salary?.employeeType)}
        periodLabel={periodLabel}
        onClose={close}
        onEdit={() => setModal("form")}
        editDisabledReason={active ? editBlockedReason(active) : null}
      />
      {bulkExport ? (
        <BulkPaySheetExport
          sheets={bulkExport.sheets}
          periodLabel={periodLabel}
          fileName={bulkExport.fileName}
          onProgress={(done, total) => setExportState({ loading: true, done, total })}
          onDone={finishExport}
        />
      ) : null}
      <PaySheetModal
        open={modal === "paysheet"}
        employee={active?.employee ?? null}
        branch={branch}
        record={active?.salary ?? null}
        employeeTypeName={typeName(active?.salary?.employeeType)}
        periodLabel={periodLabel}
        onClose={close}
      />
    </div>
  );
};
