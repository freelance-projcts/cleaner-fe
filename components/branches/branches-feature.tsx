"use client";

import { DeleteOutlined, EditOutlined, PlusOutlined, SearchOutlined, TeamOutlined } from "@ant-design/icons";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { App, Button, Input, Table, Tooltip, type TableProps } from "antd";
import Link from "next/link";
import { useState } from "react";

import { BranchDrawer } from "./branch-drawer";
import { PageHeader, Panel } from "@/components/common/page-header";
import { QueryError } from "@/components/common/query-error";
import { PERMISSIONS } from "@/constants/permissions";
import ROUTES from "@/constants/routes";
import {
  createBranch,
  deleteBranch,
  listBranches,
  updateBranch,
  type Branch,
  type BranchInput,
} from "@/lib/api/branches";
import { errorMessage, showTotal } from "@/lib/format";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { usePermissions } from "@/lib/hooks/use-permissions";
import { QUERY_KEYS } from "@/lib/query-keys";

export const BranchesFeature = () => {
  const { message, modal } = App.useApp();
  const queryClient = useQueryClient();
  const { can } = usePermissions();
  const canCreate = can(PERMISSIONS.BRANCHES_CREATE);
  const canUpdate = can(PERMISSIONS.BRANCHES_UPDATE);
  const canDelete = can(PERMISSIONS.BRANCHES_DELETE);
  const canViewEmployees = can(PERMISSIONS.EMPLOYEES_VIEW);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Branch | null>(null);

  const query = { search: debouncedSearch, page, pageSize };

  const branchesQuery = useQuery({
    queryKey: [...QUERY_KEYS.branches, query],
    queryFn: () => listBranches(query),
    placeholderData: keepPreviousData,
  });

  // Employee rows show their branch's name, so renames must refresh them too.
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.branches });
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.employees });
  };

  const openCreate = () => {
    setEditing(null);
    setDrawerOpen(true);
  };
  const openEdit = (branch: Branch) => {
    setEditing(branch);
    setDrawerOpen(true);
  };
  const closeDrawer = () => setDrawerOpen(false);

  const saveMutation = useMutation({
    mutationFn: (values: BranchInput) => (editing ? updateBranch(editing.id, values) : createBranch(values)),
    onSuccess: (branch) => {
      invalidate();
      message.success(editing ? `${branch.name} updated.` : `${branch.name} added.`);
      if (!editing) setPage(1);
      closeDrawer();
    },
    onError: (err) => message.error(errorMessage(err, editing ? "Could not update branch." : "Could not add branch.")),
  });

  const deleteMutation = useMutation({
    mutationFn: (branch: Branch) => deleteBranch(branch.id),
    onSuccess: (_, branch) => {
      invalidate();
      message.success(`${branch.name} deleted.`);
    },
    onError: (err) => message.error(errorMessage(err, "Could not delete branch.")),
  });

  const confirmDelete = (branch: Branch) =>
    modal.confirm({
      title: "Delete this branch?",
      content:
        branch.employeeCount > 0
          ? `${branch.name} still has ${branch.employeeCount} employee(s). Move them to another branch before deleting it.`
          : `${branch.name} will be permanently removed.`,
      okText: "Delete",
      okButtonProps: { danger: true, disabled: branch.employeeCount > 0 },
      cancelText: "Cancel",
      centered: true,
      onOk: () => deleteMutation.mutateAsync(branch).catch(() => undefined),
    });

  const columns: TableProps<Branch>["columns"] = [
    {
      title: "Branch",
      dataIndex: "name",
      key: "name",
      render: (_, record) => (
        <div className="min-w-40">
          <p className="font-medium text-zinc-900">{record.name}</p>
          <p className="text-xs text-zinc-500">{record.city}</p>
        </div>
      ),
    },
    {
      title: "Address",
      dataIndex: "address",
      key: "address",
      render: (value: string) => <p className="max-w-72 text-zinc-600">{value}</p>,
    },
    {
      title: "Contact",
      key: "contact",
      render: (_, record) =>
        record.contactNumber || record.email ? (
          <div className="text-sm">
            {record.contactNumber ? <p className="text-zinc-800">{record.contactNumber}</p> : null}
            {record.email ? <p className="text-xs text-zinc-500">{record.email}</p> : null}
          </div>
        ) : (
          <span className="text-zinc-400">-</span>
        ),
    },
    {
      title: "Employees",
      dataIndex: "employeeCount",
      key: "employeeCount",
      width: 130,
      render: (count: number, record) =>
        canViewEmployees ? (
          <Link
            href={`${ROUTES.EMPLOYEES}?branchId=${record.id}`}
            className="inline-flex items-center gap-1.5 font-medium"
          >
            <TeamOutlined /> {count}
          </Link>
        ) : (
          count
        ),
    },
    ...(canUpdate || canDelete
      ? [
          {
            title: "Action",
            key: "action",
            width: 110,
            render: (_: unknown, record: Branch) => (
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

  const data = branchesQuery.data;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Branches"
        description="Where Sahaja's teams are based. Every employee is assigned to one branch."
        actions={
          canCreate ? (
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              Add branch
            </Button>
          ) : null
        }
      />

      <Panel>
        <Input
          allowClear
          prefix={<SearchOutlined className="text-zinc-400" />}
          placeholder="Search name, city or address"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full sm:!w-80"
        />

        <div className="mt-5">
          {branchesQuery.isError ? (
            <QueryError
              title="Could not load branches."
              error={branchesQuery.error}
              onRetry={() => branchesQuery.refetch()}
            />
          ) : (
            <Table<Branch>
              columns={columns}
              dataSource={data?.items ?? []}
              rowKey="id"
              loading={branchesQuery.isFetching}
              scroll={{ x: "max-content" }}
              locale={{
                emptyText: debouncedSearch
                  ? "No branches match your search."
                  : canCreate
                    ? "No branches yet. Add the first one to start assigning employees."
                    : "No branches yet.",
              }}
              pagination={{
                current: page,
                pageSize,
                total: data?.total ?? 0,
                showSizeChanger: true,
                onChange: (nextPage, nextPageSize) => {
                  setPage(nextPage);
                  setPageSize(nextPageSize);
                },
                showTotal: showTotal("branches"),
              }}
            />
          )}
        </div>
      </Panel>

      <BranchDrawer
        open={drawerOpen}
        branch={editing}
        onClose={closeDrawer}
        onSubmit={(values) => saveMutation.mutate(values)}
        submitting={saveMutation.isPending}
      />
    </div>
  );
};
