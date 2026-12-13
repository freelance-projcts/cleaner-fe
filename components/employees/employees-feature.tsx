"use client";

import { DeleteOutlined, EditOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { App, Button, Input, Select, Table, Tag, Tooltip, type TableProps } from "antd";
import { useState } from "react";

import { EmployeeDrawer } from "./employee-drawer";
import { PageHeader, Panel } from "@/components/common/page-header";
import { QueryError } from "@/components/common/query-error";
import { PERMISSIONS } from "@/constants/permissions";
import {
  createEmployee,
  deleteEmployee,
  listEmployees,
  updateEmployee,
  type Employee,
  type EmployeeInput,
  type EmployeeSortField,
} from "@/lib/api/employees";
import { GENDER_LABELS, GENDER_OPTIONS, type Gender } from "@/lib/domain";
import { errorMessage, formatDay, showTotal } from "@/lib/format";
import { useBranchOptions } from "@/lib/hooks/use-branches";
import { useEmployeeTypeOptions } from "@/lib/hooks/use-employee-types";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { usePermissions } from "@/lib/hooks/use-permissions";
import { QUERY_KEYS } from "@/lib/query-keys";

type Sort = { field: EmployeeSortField; order: "asc" | "desc" };

const SORTABLE: EmployeeSortField[] = ["name", "epfNo", "serviceNo", "appointDate"];

type EmployeesFeatureProps = {
  /** From ?branchId= (the Branches page links here per branch). */
  initialBranchId?: string;
};

export const EmployeesFeature = ({ initialBranchId }: EmployeesFeatureProps) => {
  const { message, modal } = App.useApp();
  const queryClient = useQueryClient();
  const { can } = usePermissions();
  const canCreate = can(PERMISSIONS.EMPLOYEES_CREATE);
  const canUpdate = can(PERMISSIONS.EMPLOYEES_UPDATE);
  const canDelete = can(PERMISSIONS.EMPLOYEES_DELETE);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const [branchId, setBranchId] = useState<string | undefined>(initialBranchId);
  const [gender, setGender] = useState<Gender | undefined>();
  const [employeeType, setEmployeeType] = useState<string | undefined>();
  const [sort, setSort] = useState<Sort>({ field: "name", order: "asc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);

  const { options: branchOptions, isLoading: branchesLoading } = useBranchOptions();
  const { options: typeOptions, isLoading: typesLoading, nameFor: typeName } = useEmployeeTypeOptions();

  const query = {
    search: debouncedSearch,
    branchId,
    gender,
    employeeType,
    sortBy: sort.field,
    sortOrder: sort.order,
    page,
    pageSize,
  };

  const employeesQuery = useQuery({
    queryKey: [...QUERY_KEYS.employees, query],
    queryFn: () => listEmployees(query),
    placeholderData: keepPreviousData,
  });

  // Employee counts per branch change with every add/move/delete.
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.employees });
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.branches });
  };

  const openCreate = () => {
    setEditing(null);
    setDrawerOpen(true);
  };
  const openEdit = (employee: Employee) => {
    setEditing(employee);
    setDrawerOpen(true);
  };
  const closeDrawer = () => setDrawerOpen(false);

  const saveMutation = useMutation({
    mutationFn: (values: EmployeeInput) =>
      editing ? updateEmployee(editing.id, values) : createEmployee(values),
    onSuccess: (employee) => {
      invalidate();
      message.success(editing ? `${employee.name} updated.` : `${employee.name} added.`);
      if (!editing) setPage(1);
      closeDrawer();
    },
    onError: (err) =>
      message.error(errorMessage(err, editing ? "Could not update employee." : "Could not add employee.")),
  });

  const deleteMutation = useMutation({
    mutationFn: (employee: Employee) => deleteEmployee(employee.id),
    onSuccess: (_, employee) => {
      invalidate();
      message.success(`${employee.name} removed.`);
    },
    onError: (err) => message.error(errorMessage(err, "Could not delete employee.")),
  });

  const confirmDelete = (employee: Employee) =>
    modal.confirm({
      title: "Delete this employee?",
      content: `${employee.name} (EPF ${employee.epfNo}) will be permanently removed.`,
      okText: "Delete",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      centered: true,
      onOk: () => deleteMutation.mutateAsync(employee).catch(() => undefined),
    });

  const sortOrderFor = (field: EmployeeSortField) =>
    sort.field === field ? (sort.order === "asc" ? "ascend" : "descend") : null;

  const columns: TableProps<Employee>["columns"] = [
    {
      title: "Employee",
      dataIndex: "name",
      key: "name",
      sorter: true,
      sortOrder: sortOrderFor("name"),
      render: (_, record) => (
        <div className="min-w-44">
          <p className="font-medium text-zinc-900">{record.name}</p>
          <p className="text-xs text-zinc-500">NIC {record.nic}</p>
        </div>
      ),
    },
    { title: "EPF No", dataIndex: "epfNo", key: "epfNo", sorter: true, sortOrder: sortOrderFor("epfNo") },
    {
      title: "Service No",
      dataIndex: "serviceNo",
      key: "serviceNo",
      sorter: true,
      sortOrder: sortOrderFor("serviceNo"),
    },
    {
      title: "Branch",
      key: "branch",
      render: (_, record) => (
        <div>
          <p className="text-zinc-800">{record.branch.name}</p>
          <p className="text-xs text-zinc-500">{record.branch.city}</p>
        </div>
      ),
    },
    {
      title: "Type",
      dataIndex: "employeeType",
      key: "employeeType",
      render: (value: string | null) =>
        value ? <Tag variant="filled">{typeName(value)}</Tag> : <span className="text-zinc-400">-</span>,
    },
    {
      title: "Gender",
      dataIndex: "gender",
      key: "gender",
      render: (value: Gender) => <Tag variant="filled">{GENDER_LABELS[value]}</Tag>,
    },
    {
      title: "Appointed",
      dataIndex: "appointDate",
      key: "appointDate",
      sorter: true,
      sortOrder: sortOrderFor("appointDate"),
      render: formatDay,
    },
    {
      title: "Mobile",
      dataIndex: "mobileNumber",
      key: "mobileNumber",
      render: (value: string | null) => value || <span className="text-zinc-400">-</span>,
    },
    ...(canUpdate || canDelete
      ? [
          {
            title: "Action",
            key: "action",
            width: 110,
            fixed: "right" as const,
            render: (_: unknown, record: Employee) => (
              <div className="flex items-center gap-1">
                {canUpdate ? (
                  <Tooltip title="Edit">
                    <Button
                      type="text"
                      icon={<EditOutlined />}
                      aria-label={`Edit ${record.name}`}
                      onClick={() => openEdit(record)}
                    />
                  </Tooltip>
                ) : null}
                {canDelete ? (
                  <Tooltip title="Delete">
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      aria-label={`Delete ${record.name}`}
                      loading={deleteMutation.isPending && deleteMutation.variables?.id === record.id}
                      onClick={() => confirmDelete(record)}
                    />
                  </Tooltip>
                ) : null}
              </div>
            ),
          },
        ]
      : []),
  ];

  const onTableChange: TableProps<Employee>["onChange"] = (pagination, _filters, sorter) => {
    const single = Array.isArray(sorter) ? sorter[0] : sorter;
    const field = single?.columnKey as EmployeeSortField | undefined;
    if (field && single.order && SORTABLE.includes(field)) {
      setSort({ field, order: single.order === "ascend" ? "asc" : "desc" });
    } else if (!single?.order) {
      setSort({ field: "name", order: "asc" });
    }
    setPage(pagination.current ?? 1);
    setPageSize(pagination.pageSize ?? 10);
  };

  const data = employeesQuery.data;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Employees"
        description="Everyone on Sahaja's books, with the branch they work from."
        actions={
          canCreate ? (
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              Add employee
            </Button>
          ) : null
        }
      />

      <Panel>
        <div className="flex flex-wrap items-center gap-3">
          <Input
            allowClear
            prefix={<SearchOutlined className="text-zinc-400" />}
            placeholder="Search name, EPF, service no, NIC"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full sm:!w-80"
          />
          <Select
            allowClear
            showSearch={{ optionFilterProp: "label" }}
            placeholder="All branches"
            options={branchOptions}
            loading={branchesLoading}
            value={branchId}
            onChange={(value?: string) => {
              setBranchId(value);
              setPage(1);
            }}
            className="w-full sm:!w-60"
          />
          <Select
            allowClear
            placeholder="Any gender"
            options={GENDER_OPTIONS}
            value={gender}
            onChange={(value?: Gender) => {
              setGender(value);
              setPage(1);
            }}
            className="w-full sm:!w-40"
          />
          <Select
            allowClear
            placeholder="Any type"
            options={typeOptions}
            loading={typesLoading}
            value={employeeType}
            onChange={(value?: string) => {
              setEmployeeType(value);
              setPage(1);
            }}
            className="w-full sm:!w-44"
          />
        </div>

        <div className="mt-5">
          {employeesQuery.isError ? (
            <QueryError
              title="Could not load employees."
              error={employeesQuery.error}
              onRetry={() => employeesQuery.refetch()}
            />
          ) : (
            <Table<Employee>
              columns={columns}
              dataSource={data?.items ?? []}
              rowKey="id"
              loading={employeesQuery.isFetching}
              scroll={{ x: "max-content" }}
              onChange={onTableChange}
              locale={{
                emptyText:
                  debouncedSearch || branchId || gender || employeeType
                    ? "No employees match these filters."
                    : canCreate
                      ? "No employees yet. Use Add employee to register the first one."
                      : "No employees yet.",
              }}
              pagination={{
                current: page,
                pageSize,
                total: data?.total ?? 0,
                showSizeChanger: true,
                showTotal: showTotal("employees"),
              }}
            />
          )}
        </div>
      </Panel>

      <EmployeeDrawer
        open={drawerOpen}
        employee={editing}
        defaultBranchId={branchId}
        onClose={closeDrawer}
        onSubmit={(values) => saveMutation.mutate(values)}
        submitting={saveMutation.isPending}
      />
    </div>
  );
};
