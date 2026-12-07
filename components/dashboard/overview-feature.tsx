"use client";

import { ApartmentOutlined, SettingOutlined, TeamOutlined, UserOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { Empty, Skeleton, Tooltip } from "antd";
import Link from "next/link";

import { StatCard } from "./stat-card";
import { QueryError } from "@/components/common/query-error";
import { TINTS } from "@/constants/brand";
import { PERMISSIONS } from "@/constants/permissions";
import ROUTES from "@/constants/routes";
import { listEmployees } from "@/lib/api/employees";
import { listSystemConfigs } from "@/lib/api/system-configs";
import { listUsers } from "@/lib/api/users";
import { formatDay } from "@/lib/format";
import { useBranchOptions } from "@/lib/hooks/use-branches";
import { useCurrentUser } from "@/lib/hooks/use-current-user";
import { usePermissions } from "@/lib/hooks/use-permissions";
import { QUERY_KEYS } from "@/lib/query-keys";

/** How many branches the bar list shows before folding the rest into a link. */
const MAX_BRANCH_BARS = 8;

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

export const OverviewFeature = () => {
  const { data: profile } = useCurrentUser();
  const { can } = usePermissions();
  const canEmployees = can(PERMISSIONS.EMPLOYEES_VIEW);
  const canBranches = can(PERMISSIONS.BRANCHES_VIEW);
  const canUsers = can(PERMISSIONS.USERS_VIEW);
  const canConfigs = can(PERMISSIONS.SYSTEM_CONFIGS_VIEW);

  // Totals come from page-size-1 list calls; only `total` is used.
  const employeesTotal = useQuery({
    queryKey: [...QUERY_KEYS.employees, "total"],
    queryFn: () => listEmployees({ pageSize: 1 }),
    enabled: canEmployees,
  });
  const recentEmployees = useQuery({
    queryKey: [...QUERY_KEYS.employees, "recent"],
    queryFn: () => listEmployees({ sortBy: "createdAt", sortOrder: "desc", pageSize: 6 }),
    enabled: canEmployees,
  });
  const usersTotal = useQuery({
    queryKey: [...QUERY_KEYS.users, "total"],
    queryFn: () => listUsers({ pageSize: 1 }),
    enabled: canUsers,
  });
  const configsTotal = useQuery({
    queryKey: [...QUERY_KEYS.systemConfigs, "total"],
    queryFn: () => listSystemConfigs({ pageSize: 1 }),
    enabled: canConfigs,
  });
  const branches = useBranchOptions({ enabled: canBranches });

  const stats = [
    canEmployees && {
      label: "Employees",
      value: employeesTotal.data?.total,
      loading: employeesTotal.isLoading,
      icon: TeamOutlined,
      href: ROUTES.EMPLOYEES,
      ...TINTS[0],
    },
    canBranches && {
      label: "Branches",
      value: branches.data?.length,
      loading: branches.isLoading,
      icon: ApartmentOutlined,
      href: ROUTES.BRANCHES,
      ...TINTS[1],
    },
    canUsers && {
      label: "Portal users",
      value: usersTotal.data?.total,
      loading: usersTotal.isLoading,
      icon: UserOutlined,
      href: ROUTES.USERS,
      ...TINTS[2],
    },
    canConfigs && {
      label: "System settings",
      value: configsTotal.data?.total,
      loading: configsTotal.isLoading,
      icon: SettingOutlined,
      href: ROUTES.SYSTEM_CONFIGS,
      ...TINTS[3],
    },
  ].filter((stat) => stat !== false);

  const ranked = [...branches.branches].sort((a, b) => b.employeeCount - a.employeeCount);
  const shown = ranked.slice(0, MAX_BRANCH_BARS);
  const maxCount = Math.max(1, ...shown.map((b) => b.employeeCount));

  const firstName = profile?.user.name.split(" ")[0] ?? "";

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-zinc-500">
          {new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          {greeting()}, {firstName}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">Signed in as {profile?.user.role.name}.</p>
      </div>

      {stats.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8">
          <Empty description="Your role doesn't include any pages yet. Ask an administrator for access." />
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[1.1fr_1fr]">
        {canBranches ? (
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-zinc-900">Employees by branch</h2>
              <Link href={ROUTES.BRANCHES} className="shrink-0 whitespace-nowrap text-sm font-medium">
                All branches
              </Link>
            </div>

            <div className="mt-5">
              {branches.isError ? (
                <QueryError title="Could not load branches." error={branches.error} onRetry={() => branches.refetch()} />
              ) : branches.isLoading ? (
                <Skeleton active paragraph={{ rows: 5 }} title={false} />
              ) : shown.length === 0 ? (
                <Empty description="No branches yet." image={Empty.PRESENTED_IMAGE_SIMPLE} />
              ) : (
                <ul className="space-y-3.5">
                  {shown.map((branch) => (
                    <li key={branch.id}>
                      <Tooltip
                        title={`${branch.employeeCount} employee${branch.employeeCount === 1 ? "" : "s"} at ${branch.name}`}
                        placement="topLeft"
                      >
                        <div className="cursor-default">
                          <div className="flex items-baseline justify-between gap-3 text-sm">
                            <span className="truncate text-zinc-700">
                              {branch.name} <span className="text-zinc-400">{branch.city}</span>
                            </span>
                            <span className="font-medium tabular-nums text-zinc-900">{branch.employeeCount}</span>
                          </div>
                          {/* Thin bar anchored at the baseline (left); rounded data end only. */}
                          <div className="mt-1.5 h-2 rounded-r bg-zinc-100">
                            <div
                              className="h-2 rounded-r bg-brand"
                              style={{ width: `${(branch.employeeCount / maxCount) * 100}%` }}
                            />
                          </div>
                        </div>
                      </Tooltip>
                    </li>
                  ))}
                </ul>
              )}
              {ranked.length > shown.length ? (
                <Link href={ROUTES.BRANCHES} className="mt-4 inline-block text-sm">
                  and {ranked.length - shown.length} more
                </Link>
              ) : null}
            </div>
          </section>
        ) : null}

        {canEmployees ? (
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-zinc-900">Recently added</h2>
              <Link href={ROUTES.EMPLOYEES} className="shrink-0 whitespace-nowrap text-sm font-medium">
                All employees
              </Link>
            </div>

            <div className="mt-3">
              {recentEmployees.isError ? (
                <QueryError
                  title="Could not load employees."
                  error={recentEmployees.error}
                  onRetry={() => recentEmployees.refetch()}
                />
              ) : recentEmployees.isLoading ? (
                <Skeleton active avatar paragraph={{ rows: 4 }} />
              ) : (recentEmployees.data?.items.length ?? 0) === 0 ? (
                <Empty description="No employees yet." image={Empty.PRESENTED_IMAGE_SIMPLE} />
              ) : (
                <ul className="divide-y divide-zinc-100">
                  {recentEmployees.data?.items.map((employee) => (
                    <li key={employee.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-zinc-900">{employee.name}</p>
                        <p className="truncate text-xs text-zinc-500">
                          EPF {employee.epfNo} at {employee.branch.name}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-zinc-400">Appointed {formatDay(employee.appointDate)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
};
