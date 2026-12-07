"use client";

import { DeleteOutlined, EditOutlined, KeyOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { App, Button, Input, Select, Switch, Table, Tag, Tooltip, type TableProps } from "antd";
import { useState } from "react";

import { ResetPasswordModal } from "./reset-password-modal";
import { UserDrawer } from "./user-drawer";
import { PageHeader, Panel } from "@/components/common/page-header";
import { QueryError } from "@/components/common/query-error";
import { PERMISSIONS } from "@/constants/permissions";
import {
  createUser,
  deleteUser,
  listUsers,
  resetUserPassword,
  updateUser,
  type User,
  type UserCreateInput,
} from "@/lib/api/users";
import { errorMessage, formatDateTime, initials, showTotal } from "@/lib/format";
import { useCurrentUser } from "@/lib/hooks/use-current-user";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { usePermissions } from "@/lib/hooks/use-permissions";
import { useRoles } from "@/lib/hooks/use-roles";
import { QUERY_KEYS } from "@/lib/query-keys";

type StatusFilter = "active" | "inactive";

const STATUS_OPTIONS: { label: string; value: StatusFilter }[] = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

export const UsersFeature = () => {
  const { message, modal } = App.useApp();
  const queryClient = useQueryClient();
  const { data: me } = useCurrentUser();
  const { can, isSuperAdmin } = usePermissions();
  const canCreate = can(PERMISSIONS.USERS_CREATE);
  const canUpdate = can(PERMISSIONS.USERS_UPDATE);
  const canDelete = can(PERMISSIONS.USERS_DELETE);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const [roleId, setRoleId] = useState<string | undefined>();
  const [status, setStatus] = useState<StatusFilter | undefined>();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [resetting, setResetting] = useState<User | null>(null);

  // Role names come from GET /roles, which needs roles.view.
  const { roles, isLoading: rolesLoading } = useRoles({ enabled: can(PERMISSIONS.ROLES_VIEW) });
  // Only a super admin may hand out the super admin role (the backend enforces this too).
  const assignableRoleOptions = roles
    .filter((role) => isSuperAdmin || !role.isSuperAdmin)
    .map((role) => ({ label: role.name, value: role.id }));
  const filterRoleOptions = roles.map((role) => ({ label: role.name, value: role.id }));

  const query = {
    search: debouncedSearch,
    roleId,
    isActive: status === undefined ? undefined : status === "active",
    page,
    pageSize,
  };

  const usersQuery = useQuery({
    queryKey: [...QUERY_KEYS.users, query],
    queryFn: () => listUsers(query),
    placeholderData: keepPreviousData,
  });

  // Roles show how many users hold them, so keep those counts fresh too.
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users });
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.roles });
  };

  const isSelf = (user: User | null) => user !== null && user.id === me?.user.id;
  // Non super admins can't manage super admin accounts.
  const canManage = (user: User) => isSuperAdmin || !user.role.isSuperAdmin;

  const openCreate = () => {
    setEditing(null);
    setDrawerOpen(true);
  };
  const openEdit = (user: User) => {
    setEditing(user);
    setDrawerOpen(true);
  };
  const closeDrawer = () => setDrawerOpen(false);

  const saveMutation = useMutation({
    mutationFn: ({ password, ...values }: UserCreateInput) =>
      editing
        ? updateUser(
            editing.id,
            // Never send role/status for yourself: the backend refuses those changes.
            isSelf(editing) ? { name: values.name, email: values.email, mobileNumber: values.mobileNumber } : values,
          )
        : createUser({ ...values, password }),
    onSuccess: (user) => {
      invalidate();
      if (isSelf(user)) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.currentUser });
      message.success(editing ? `${user.name} updated.` : `${user.name} added.`);
      if (!editing) setPage(1);
      closeDrawer();
    },
    onError: (err) => message.error(errorMessage(err, editing ? "Could not update user." : "Could not add user.")),
  });

  const statusMutation = useMutation({
    mutationFn: (user: User) => updateUser(user.id, { isActive: !user.isActive }),
    onSuccess: (user) => {
      invalidate();
      message.success(user.isActive ? `${user.name} can sign in again.` : `${user.name} has been deactivated.`);
    },
    onError: (err) => message.error(errorMessage(err, "Could not change the account status.")),
  });

  const resetMutation = useMutation({
    mutationFn: ({ user, password }: { user: User; password: string }) => resetUserPassword(user.id, password),
    onSuccess: (_, { user }) => {
      message.success(`Password reset for ${user.name}.`);
      setResetting(null);
    },
    onError: (err) => message.error(errorMessage(err, "Could not reset the password.")),
  });

  const deleteMutation = useMutation({
    mutationFn: (user: User) => deleteUser(user.id),
    onSuccess: (_, user) => {
      invalidate();
      message.success(`${user.name} deleted.`);
    },
    onError: (err) => message.error(errorMessage(err, "Could not delete user.")),
  });

  const confirmDelete = (user: User) =>
    modal.confirm({
      title: "Delete this user?",
      content: `${user.name} (${user.email}) will lose access immediately. To keep their history, deactivate the account instead.`,
      okText: "Delete",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      centered: true,
      onOk: () => deleteMutation.mutateAsync(user).catch(() => undefined),
    });

  const columns: TableProps<User>["columns"] = [
    {
      title: "User",
      key: "user",
      render: (_, record) => (
        <div className="flex min-w-56 items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-zinc-100 text-xs font-bold text-zinc-600">
            {initials(record.name)}
          </span>
          <div className="min-w-0">
            <p className="font-medium text-zinc-900">
              {record.name}
              {isSelf(record) ? <span className="ml-2 text-xs font-normal text-zinc-400">(you)</span> : null}
            </p>
            <p className="truncate text-xs text-zinc-500">{record.email}</p>
          </div>
        </div>
      ),
    },
    {
      title: "Mobile",
      dataIndex: "mobileNumber",
      key: "mobileNumber",
      render: (value: string | null) => value || <span className="text-zinc-400">-</span>,
    },
    {
      title: "Role",
      key: "role",
      render: (_, record) => (
        <Tag color={record.role.isSuperAdmin ? "red" : undefined} variant="filled">
          {record.role.name}
        </Tag>
      ),
    },
    {
      title: "Status",
      key: "status",
      width: 120,
      render: (_, record) =>
        canUpdate && !isSelf(record) && canManage(record) ? (
          <Tooltip title={record.isActive ? "Deactivate" : "Activate"}>
            <Switch
              size="small"
              checked={record.isActive}
              loading={statusMutation.isPending && statusMutation.variables?.id === record.id}
              onChange={() => statusMutation.mutate(record)}
              aria-label={`${record.isActive ? "Deactivate" : "Activate"} ${record.name}`}
            />
          </Tooltip>
        ) : (
          <Tag color={record.isActive ? "green" : "default"} variant="filled">
            {record.isActive ? "Active" : "Inactive"}
          </Tag>
        ),
    },
    {
      title: "Last sign in",
      dataIndex: "lastLoginAt",
      key: "lastLoginAt",
      render: (value: string | null) => <span className="text-zinc-600">{formatDateTime(value)}</span>,
    },
    ...(canUpdate || canDelete
      ? [
          {
            title: "Action",
            key: "action",
            width: 140,
            render: (_: unknown, record: User) =>
              canManage(record) ? (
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
                  {canUpdate && !isSelf(record) ? (
                    <Tooltip title="Reset password">
                      <Button
                        type="text"
                        icon={<KeyOutlined />}
                        aria-label={`Reset password for ${record.name}`}
                        onClick={() => setResetting(record)}
                      />
                    </Tooltip>
                  ) : null}
                  {canDelete && !isSelf(record) ? (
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
              ) : (
                <span className="text-xs text-zinc-400">Super admin only</span>
              ),
          },
        ]
      : []),
  ];

  const data = usersQuery.data;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Users"
        description="People who can sign in to this portal. What each one sees depends on their role."
        actions={
          canCreate ? (
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              Add user
            </Button>
          ) : null
        }
      />

      <Panel>
        <div className="flex flex-wrap items-center gap-3">
          <Input
            allowClear
            prefix={<SearchOutlined className="text-zinc-400" />}
            placeholder="Search name, email or mobile"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full sm:!w-80"
          />
          {filterRoleOptions.length > 0 ? (
            <Select
              allowClear
              placeholder="All roles"
              options={filterRoleOptions}
              value={roleId}
              onChange={(value?: string) => {
                setRoleId(value);
                setPage(1);
              }}
              className="w-full sm:!w-48"
            />
          ) : null}
          <Select
            allowClear
            placeholder="Any status"
            options={STATUS_OPTIONS}
            value={status}
            onChange={(value?: StatusFilter) => {
              setStatus(value);
              setPage(1);
            }}
            className="w-full sm:!w-40"
          />
        </div>

        <div className="mt-5">
          {usersQuery.isError ? (
            <QueryError title="Could not load users." error={usersQuery.error} onRetry={() => usersQuery.refetch()} />
          ) : (
            <Table<User>
              columns={columns}
              dataSource={data?.items ?? []}
              rowKey="id"
              loading={usersQuery.isFetching}
              scroll={{ x: "max-content" }}
              locale={{ emptyText: "No users match these filters." }}
              pagination={{
                current: page,
                pageSize,
                total: data?.total ?? 0,
                showSizeChanger: true,
                onChange: (nextPage, nextPageSize) => {
                  setPage(nextPage);
                  setPageSize(nextPageSize);
                },
                showTotal: showTotal("users"),
              }}
            />
          )}
        </div>
      </Panel>

      <UserDrawer
        open={drawerOpen}
        user={editing}
        isSelf={isSelf(editing)}
        roleOptions={assignableRoleOptions}
        rolesLoading={rolesLoading}
        onClose={closeDrawer}
        onSubmit={(values) => saveMutation.mutate(values)}
        submitting={saveMutation.isPending}
      />

      <ResetPasswordModal
        user={resetting}
        onClose={() => setResetting(null)}
        onSubmit={(password) => resetting && resetMutation.mutate({ user: resetting, password })}
        submitting={resetMutation.isPending}
      />
    </div>
  );
};
