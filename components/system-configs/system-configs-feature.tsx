"use client";

import { DeleteOutlined, EditOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { App, Button, Input, Select, Table, Tag, Tooltip, type TableProps } from "antd";
import { useState } from "react";

import { SystemConfigDrawer } from "./system-config-drawer";
import { PageHeader, Panel } from "@/components/common/page-header";
import { QueryError } from "@/components/common/query-error";
import { PERMISSIONS } from "@/constants/permissions";
import {
  createSystemConfig,
  deleteSystemConfig,
  listSystemConfigs,
  updateSystemConfig,
  type SystemConfig,
  type SystemConfigCreateInput,
} from "@/lib/api/system-configs";
import { CONFIG_VALUE_TYPE_LABELS, CONFIG_VALUE_TYPES, type ConfigValueType } from "@/lib/domain";
import { errorMessage, formatDateTime, showTotal } from "@/lib/format";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { usePermissions } from "@/lib/hooks/use-permissions";
import { QUERY_KEYS } from "@/lib/query-keys";

const TYPE_OPTIONS = CONFIG_VALUE_TYPES.map((value) => ({ value, label: CONFIG_VALUE_TYPE_LABELS[value] }));

const ConfigValue = ({ config }: { config: SystemConfig }) => {
  switch (config.valueType) {
    case "BOOLEAN":
      return (
        <Tag color={config.typedValue ? "green" : "default"} variant="filled">
          {config.typedValue ? "Yes" : "No"}
        </Tag>
      );
    case "JSON":
      return (
        <code className="block max-w-72 truncate rounded-md bg-zinc-100 px-2 py-1 font-mono text-xs text-zinc-700">
          {config.value}
        </code>
      );
    case "NUMBER":
      return <span className="font-mono text-zinc-900">{config.value}</span>;
    default:
      return <p className="max-w-72 truncate text-zinc-800">{config.value || <span className="text-zinc-400">Empty</span>}</p>;
  }
};

export const SystemConfigsFeature = () => {
  const { message, modal } = App.useApp();
  const queryClient = useQueryClient();
  const { can } = usePermissions();
  const canCreate = can(PERMISSIONS.SYSTEM_CONFIGS_CREATE);
  const canUpdate = can(PERMISSIONS.SYSTEM_CONFIGS_UPDATE);
  const canDelete = can(PERMISSIONS.SYSTEM_CONFIGS_DELETE);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const [valueType, setValueType] = useState<ConfigValueType | undefined>();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<SystemConfig | null>(null);

  const query = { search: debouncedSearch, valueType, page, pageSize };

  const configsQuery = useQuery({
    queryKey: [...QUERY_KEYS.systemConfigs, query],
    queryFn: () => listSystemConfigs(query),
    placeholderData: keepPreviousData,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.systemConfigs });
    // SALARY_RULES / DAILY_SALARY_RATES feed the salary page's settings.
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.salaries });
  };

  const openCreate = () => {
    setEditing(null);
    setDrawerOpen(true);
  };
  const openEdit = (config: SystemConfig) => {
    setEditing(config);
    setDrawerOpen(true);
  };
  const closeDrawer = () => setDrawerOpen(false);

  const saveMutation = useMutation({
    mutationFn: ({ key, ...values }: SystemConfigCreateInput) =>
      editing ? updateSystemConfig(editing.id, values) : createSystemConfig({ key, ...values }),
    onSuccess: (config) => {
      invalidate();
      message.success(editing ? `${config.displayName} updated.` : `${config.displayName} added.`);
      if (!editing) setPage(1);
      closeDrawer();
    },
    onError: (err) => message.error(errorMessage(err, editing ? "Could not update setting." : "Could not add setting.")),
  });

  const deleteMutation = useMutation({
    mutationFn: (config: SystemConfig) => deleteSystemConfig(config.id),
    onSuccess: (_, config) => {
      invalidate();
      message.success(`${config.displayName} deleted.`);
    },
    onError: (err) => message.error(errorMessage(err, "Could not delete setting.")),
  });

  const confirmDelete = (config: SystemConfig) =>
    modal.confirm({
      title: "Delete this setting?",
      content: `${config.displayName} (${config.key}) will be removed. Any feature that reads this key falls back to its default.`,
      okText: "Delete",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      centered: true,
      onOk: () => deleteMutation.mutateAsync(config).catch(() => undefined),
    });

  const columns: TableProps<SystemConfig>["columns"] = [
    {
      title: "Setting",
      key: "setting",
      render: (_, record) => (
        <div className="min-w-48">
          <p className="font-medium text-zinc-900">{record.displayName}</p>
          <p className="font-mono text-xs text-zinc-400">{record.key}</p>
        </div>
      ),
    },
    { title: "Value", key: "value", render: (_, record) => <ConfigValue config={record} /> },
    {
      title: "Type",
      dataIndex: "valueType",
      key: "valueType",
      render: (value: ConfigValueType) => <Tag variant="filled">{CONFIG_VALUE_TYPE_LABELS[value]}</Tag>,
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      render: (value: string | null) =>
        value ? <p className="max-w-80 text-zinc-600">{value}</p> : <span className="text-zinc-400">-</span>,
    },
    {
      title: "Updated",
      dataIndex: "updatedAt",
      key: "updatedAt",
      render: (value: string) => <span className="text-zinc-600">{formatDateTime(value)}</span>,
    },
    ...(canUpdate || canDelete
      ? [
          {
            title: "Action",
            key: "action",
            width: 110,
            render: (_: unknown, record: SystemConfig) => (
              <div className="flex items-center gap-1">
                {canUpdate ? (
                  <Tooltip title="Edit">
                    <Button
                      type="text"
                      icon={<EditOutlined />}
                      aria-label={`Edit ${record.displayName}`}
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
                      aria-label={`Delete ${record.displayName}`}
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

  const data = configsQuery.data;

  return (
    <div className="space-y-5">
      <PageHeader
        title="System Configs"
        description="Named values the system reads for its business rules. Keys are fixed; values can change any time."
        actions={
          canCreate ? (
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              Add setting
            </Button>
          ) : null
        }
      />

      <Panel>
        <div className="flex flex-wrap items-center gap-3">
          <Input
            allowClear
            prefix={<SearchOutlined className="text-zinc-400" />}
            placeholder="Search name or key"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full sm:!w-80"
          />
          <Select
            allowClear
            placeholder="Any type"
            options={TYPE_OPTIONS}
            value={valueType}
            onChange={(value?: ConfigValueType) => {
              setValueType(value);
              setPage(1);
            }}
            className="w-full sm:!w-40"
          />
        </div>

        <div className="mt-5">
          {configsQuery.isError ? (
            <QueryError
              title="Could not load settings."
              error={configsQuery.error}
              onRetry={() => configsQuery.refetch()}
            />
          ) : (
            <Table<SystemConfig>
              columns={columns}
              dataSource={data?.items ?? []}
              rowKey="id"
              loading={configsQuery.isFetching}
              scroll={{ x: "max-content" }}
              locale={{
                emptyText:
                  debouncedSearch || valueType
                    ? "No settings match these filters."
                    : "No settings yet. They hold values like rates and limits that the system reads.",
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
                showTotal: showTotal("settings"),
              }}
            />
          )}
        </div>
      </Panel>

      <SystemConfigDrawer
        open={drawerOpen}
        config={editing}
        onClose={closeDrawer}
        onSubmit={(values) => saveMutation.mutate(values)}
        submitting={saveMutation.isPending}
      />
    </div>
  );
};
