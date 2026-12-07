"use client";

import { DeleteOutlined, EditOutlined, LockOutlined, PlusOutlined, TeamOutlined } from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, App, Button, Skeleton, Tag, Tooltip } from "antd";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { PermissionMatrix } from "./permission-matrix";
import { RoleModal } from "./role-modal";
import { PageHeader, Panel } from "@/components/common/page-header";
import { QueryError } from "@/components/common/query-error";
import { PERMISSIONS, type PermissionKey } from "@/constants/permissions";
import {
  createRole,
  deleteRole,
  listPermissionModules,
  setRolePermissions,
  updateRole,
  type Role,
  type RoleCreateInput,
} from "@/lib/api/roles";
import { errorMessage } from "@/lib/format";
import { useCurrentUser } from "@/lib/hooks/use-current-user";
import { usePermissions } from "@/lib/hooks/use-permissions";
import { useRoles } from "@/lib/hooks/use-roles";
import { QUERY_KEYS } from "@/lib/query-keys";

const sameKeys = (a: PermissionKey[], b: PermissionKey[]) =>
  a.length === b.length && a.every((key) => b.includes(key));

export const RolesFeature = () => {
  const { message, modal } = App.useApp();
  const queryClient = useQueryClient();
  const { data: me } = useCurrentUser();
  const { can, isSuperAdmin } = usePermissions();
  const canCreate = can(PERMISSIONS.ROLES_CREATE);
  const canUpdate = can(PERMISSIONS.ROLES_UPDATE);
  const canDelete = can(PERMISSIONS.ROLES_DELETE);
  const canAssign = can(PERMISSIONS.ROLES_ASSIGN_PERMISSIONS);

  const rolesQuery = useRoles();
  const modulesQuery = useQuery({
    queryKey: QUERY_KEYS.permissionModules,
    queryFn: listPermissionModules,
    staleTime: Infinity,
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Unsaved permission edits for the selected role; null = no edits.
  const [draft, setDraft] = useState<PermissionKey[] | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Role | null>(null);

  const roles = rolesQuery.roles;
  const selected = roles.find((role) => role.id === selectedId) ?? roles[0] ?? null;
  const effective = draft ?? selected?.permissions ?? [];
  const dirty = draft !== null && selected !== null && !sameKeys(draft, selected.permissions);
  const matrixLocked = !selected || selected.isSuperAdmin || !canAssign;

  const selectRole = (role: Role) => {
    setSelectedId(role.id);
    setDraft(null);
  };

  // You can only grant what you hold yourself (the backend enforces the same).
  const lockReason = (key: PermissionKey) =>
    !isSuperAdmin && !can(key) && !selected?.permissions.includes(key)
      ? "You can only grant permissions you hold yourself."
      : null;

  const invalidateRoles = () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.roles });

  const saveRoleMutation = useMutation({
    mutationFn: (values: RoleCreateInput) =>
      editing ? updateRole(editing.id, { name: values.name, description: values.description }) : createRole(values),
    onSuccess: (role) => {
      invalidateRoles();
      message.success(editing ? `${role.name} updated.` : `${role.name} created. Now choose its permissions.`);
      if (!editing) selectRole(role);
      setModalOpen(false);
    },
    onError: (err) => message.error(errorMessage(err, editing ? "Could not update role." : "Could not create role.")),
  });

  const permissionsMutation = useMutation({
    mutationFn: ({ role, keys }: { role: Role; keys: PermissionKey[] }) => setRolePermissions(role.id, keys),
    onSuccess: async (role) => {
      await invalidateRoles();
      setDraft(null);
      // If you just edited your own role, your menus and buttons change too.
      if (role.id === me?.user.role.id) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.currentUser });
      message.success(`Permissions saved for ${role.name}. They apply on each user's next request.`);
    },
    onError: (err) => message.error(errorMessage(err, "Could not save permissions.")),
  });

  const deleteMutation = useMutation({
    mutationFn: (role: Role) => deleteRole(role.id),
    onSuccess: (_, role) => {
      invalidateRoles();
      setSelectedId(null);
      setDraft(null);
      message.success(`${role.name} deleted.`);
    },
    onError: (err) => message.error(errorMessage(err, "Could not delete role.")),
  });

  const confirmDelete = (role: Role) =>
    modal.confirm({
      title: "Delete this role?",
      content:
        role.userCount > 0
          ? `${role.userCount} user(s) still have ${role.name}. Move them to another role first.`
          : `${role.name} will be permanently removed.`,
      okText: "Delete",
      okButtonProps: { danger: true, disabled: role.userCount > 0 },
      cancelText: "Cancel",
      centered: true,
      onOk: () => deleteMutation.mutateAsync(role).catch(() => undefined),
    });

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (role: Role) => {
    setEditing(role);
    setModalOpen(true);
  };

  if (rolesQuery.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Roles & Permissions" />
        <QueryError title="Could not load roles." error={rolesQuery.error} onRetry={() => rolesQuery.refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Roles & Permissions"
        description="A role decides which pages and actions its users get. Changes apply on their next request."
        actions={
          canCreate ? (
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              New role
            </Button>
          ) : null
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-[300px_1fr]">
        {/* Role list */}
        <nav aria-label="Roles" className="space-y-2">
          {rolesQuery.isLoading
            ? Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="rounded-2xl border border-zinc-200 bg-white p-4">
                  <Skeleton active paragraph={{ rows: 1 }} title={{ width: "60%" }} />
                </div>
              ))
            : roles.map((role) => {
                const active = role.id === selected?.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => selectRole(role)}
                    aria-current={active ? "true" : undefined}
                    className={[
                      "relative w-full cursor-pointer rounded-2xl border bg-white p-4 text-left transition-colors",
                      active ? "border-zinc-900" : "border-zinc-200 hover:border-zinc-300",
                    ].join(" ")}
                  >
                    {active ? (
                      <motion.span
                        layoutId="role-active"
                        className="absolute inset-y-4 left-0 w-1 rounded-full bg-brand"
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                      />
                    ) : null}
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-zinc-900">{role.name}</p>
                      {role.isSuperAdmin ? (
                        <Tag color="red" variant="filled" className="!m-0">
                          Full access
                        </Tag>
                      ) : role.isSystem ? (
                        <Tag variant="filled" className="!m-0">
                          System
                        </Tag>
                      ) : null}
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-zinc-400">{role.code}</p>
                    <p className="mt-3 flex items-center gap-4 text-xs text-zinc-500">
                      <span className="flex items-center gap-1.5">
                        <TeamOutlined /> {role.userCount} {role.userCount === 1 ? "user" : "users"}
                      </span>
                      <span>{role.permissions.length} permissions</span>
                    </p>
                  </button>
                );
              })}
        </nav>

        {/* Selected role */}
        <Panel className="!p-0">
          {selected ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-100 p-5 sm:p-6">
                <div className="min-w-0">
                  <h2 className="font-display text-xl font-bold text-zinc-900">{selected.name}</h2>
                  <p className="mt-1 max-w-[60ch] text-sm text-zinc-500">
                    {selected.description || "No description."}
                  </p>
                </div>
                <div className="flex gap-1">
                  {canUpdate && (!selected.isSuperAdmin || isSuperAdmin) ? (
                    <Tooltip title="Edit name and description">
                      <Button
                        type="text"
                        icon={<EditOutlined />}
                        aria-label={`Edit ${selected.name}`}
                        onClick={() => openEdit(selected)}
                      />
                    </Tooltip>
                  ) : null}
                  {canDelete && !selected.isSystem ? (
                    <Tooltip title="Delete role">
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        aria-label={`Delete ${selected.name}`}
                        loading={deleteMutation.isPending}
                        onClick={() => confirmDelete(selected)}
                      />
                    </Tooltip>
                  ) : null}
                </div>
              </div>

              <div className="px-5 sm:px-6">
                {selected.isSuperAdmin ? (
                  <Alert
                    className="!mt-5"
                    type="info"
                    showIcon
                    icon={<LockOutlined />}
                    title="The super admin role always has every permission."
                  />
                ) : !canAssign ? (
                  <Alert
                    className="!mt-5"
                    type="info"
                    showIcon
                    icon={<LockOutlined />}
                    title="You can view this role's permissions but not change them."
                  />
                ) : null}

                {modulesQuery.isError ? (
                  <div className="py-5">
                    <QueryError
                      title="Could not load the permission list."
                      error={modulesQuery.error}
                      onRetry={() => modulesQuery.refetch()}
                    />
                  </div>
                ) : modulesQuery.isLoading ? (
                  <div className="py-6">
                    <Skeleton active paragraph={{ rows: 8 }} />
                  </div>
                ) : (
                  <PermissionMatrix
                    modules={modulesQuery.data ?? []}
                    value={effective}
                    onChange={setDraft}
                    disabled={matrixLocked}
                    lockReason={lockReason}
                  />
                )}
              </div>

              <AnimatePresence>
                {dirty ? (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 12 }}
                    transition={{ duration: 0.2 }}
                    className="sticky bottom-4 mx-4 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-lg shadow-zinc-900/20"
                  >
                    <span>Unsaved changes to {selected.name}</span>
                    <div className="flex gap-2">
                      <Button size="small" ghost onClick={() => setDraft(null)}>
                        Discard
                      </Button>
                      <Button
                        size="small"
                        type="primary"
                        loading={permissionsMutation.isPending}
                        onClick={() => permissionsMutation.mutate({ role: selected, keys: effective })}
                      >
                        Save permissions
                      </Button>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </>
          ) : rolesQuery.isLoading ? (
            <div className="p-6">
              <Skeleton active paragraph={{ rows: 8 }} />
            </div>
          ) : (
            <p className="p-6 text-sm text-zinc-500">No roles found.</p>
          )}
        </Panel>
      </div>

      <RoleModal
        open={modalOpen}
        role={editing}
        onClose={() => setModalOpen(false)}
        onSubmit={(values) => saveRoleMutation.mutate(values)}
        submitting={saveRoleMutation.isPending}
      />
    </div>
  );
};
