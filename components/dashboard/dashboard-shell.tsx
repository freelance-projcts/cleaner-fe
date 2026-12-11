"use client";

import {
  ApartmentOutlined,
  AppstoreOutlined,
  DownOutlined,
  GlobalOutlined,
  IdcardOutlined,
  LogoutOutlined,
  MailOutlined,
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
  PhoneOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { useQueryClient } from "@tanstack/react-query";
import { App, Drawer, Popover, Tooltip } from "antd";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ComponentType, type CSSProperties, type ReactNode } from "react";

import { BrandMark, Wordmark } from "@/components/common/brand-mark";
import { FontSizeControl } from "@/components/common/font-size-control";
import { COMPANY } from "@/constants/company";
import { canAccessRoute } from "@/constants/route-access";
import ROUTES from "@/constants/routes";
import { logout } from "@/lib/api/auth";
import { initials } from "@/lib/format";
import { useCurrentUser } from "@/lib/hooks/use-current-user";
import { useSidebarCollapsed } from "@/lib/hooks/use-sidebar-collapsed";
import { usePermissions } from "@/lib/hooks/use-permissions";

type NavItem = {
  label: string;
  href: string;
  icon: ComponentType;
  exact?: boolean;
};

const NAV: NavItem[] = [
  { label: "Overview", href: ROUTES.DASHBOARD, icon: AppstoreOutlined, exact: true },
  { label: "Employees", href: ROUTES.EMPLOYEES, icon: TeamOutlined },
  { label: "Branches", href: ROUTES.BRANCHES, icon: ApartmentOutlined },
  { label: "Staff Salary", href: ROUTES.SALARIES, icon: WalletOutlined },
  { label: "Users", href: ROUTES.USERS, icon: UserOutlined },
  { label: "Roles & Permissions", href: ROUTES.ROLES, icon: SafetyCertificateOutlined },
  { label: "System Configs", href: ROUTES.SYSTEM_CONFIGS, icon: SettingOutlined },
];

const isActive = (pathname: string, item: Pick<NavItem, "href" | "exact">) =>
  item.exact ? pathname === item.href : pathname.startsWith(item.href);

const useLogout = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { modal } = App.useApp();

  return () =>
    modal.confirm({
      title: "Sign out?",
      content: "You will need to sign in again to continue.",
      okText: "Sign out",
      cancelText: "Stay",
      centered: true,
      onOk: async () => {
        try {
          await logout();
        } catch {
          // The session may already be gone server-side; clear it locally regardless.
        }
        // Clear everything: the next sign-in may be a different user with
        // different permissions, and must never see this user's cached data.
        queryClient.clear();
        router.replace(ROUTES.LOGIN);
      },
    });
};

type SidebarProps = { onNavigate?: () => void; collapsed?: boolean };

const Sidebar = ({ onNavigate, collapsed = false }: SidebarProps) => {
  const pathname = usePathname();
  const { can } = usePermissions();
  const items = NAV.filter((item) => canAccessRoute(item.href, can));

  return (
    <div className="flex h-full flex-col overflow-hidden bg-ink text-white">
      <Link
        href={ROUTES.DASHBOARD}
        onClick={onNavigate}
        aria-label={collapsed ? COMPANY.name : undefined}
        className={["flex items-center gap-3 pb-8 pt-8", collapsed ? "justify-center px-3" : "px-6"].join(" ")}
      >
        <BrandMark size={40} />
        {collapsed ? null : <Wordmark className="text-base" />}
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-3" aria-label="Portal">
        {items.map(({ label, href, icon: Icon, exact }) => {
          const active = isActive(pathname, { href, exact });
          return (
            <Tooltip key={href} title={collapsed ? label : null} placement="right">
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              aria-label={collapsed ? label : undefined}
              className={[
                "relative flex items-center gap-3 rounded-xl py-2.5 text-sm transition-colors",
                collapsed ? "justify-center px-0" : "px-3",
                active ? "font-semibold !text-white" : "!text-white/60 hover:bg-white/5 hover:!text-white",
              ].join(" ")}
            >
              {active ? (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-xl bg-white/10"
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                >
                  <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-brand" />
                </motion.span>
              ) : null}
              <span className="relative text-base">
                <Icon />
              </span>
              {collapsed ? null : <span className="relative whitespace-nowrap">{label}</span>}
            </Link>
            </Tooltip>
          );
        })}
      </nav>

      {collapsed ? (
        <div className="flex justify-center border-t border-white/10 py-5">
          <Tooltip title="View public website" placement="right">
            <Link href={ROUTES.HOME} aria-label="View public website" className="text-base !text-white/60 hover:!text-white">
              <GlobalOutlined />
            </Link>
          </Tooltip>
        </div>
      ) : (
        <div className="border-t border-white/10 px-6 py-5 text-xs text-white/45">
          <Link href={ROUTES.HOME} className="flex items-center gap-2 !text-white/60 hover:!text-white">
            <GlobalOutlined /> View public website
          </Link>
          <p className="mt-3">{COMPANY.address.line1}</p>
          <p>{COMPANY.address.city}</p>
        </div>
      )}
    </div>
  );
};

type ProfileFieldRow = {
  label: string;
  value: string;
  icon: ComponentType<{ style?: CSSProperties }>;
};

const ProfileRow = ({ label, value, icon: Icon }: ProfileFieldRow) => (
  <div className="flex items-center gap-3 px-4 py-2.5">
    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zinc-100 text-zinc-500">
      <Icon style={{ fontSize: 14 }} />
    </span>
    <div className="min-w-0">
      <p className="text-[11px] font-medium text-zinc-400">{label}</p>
      <p className="truncate text-sm font-medium text-zinc-800">{value}</p>
    </div>
  </div>
);

const ProfileCard = ({ onNavigate }: { onNavigate: () => void }) => {
  const handleLogout = useLogout();
  const { data: profile } = useCurrentUser();
  const user = profile?.user;

  const fields: ProfileFieldRow[] = [
    { label: "Mobile", value: user?.mobileNumber || "Not set", icon: PhoneOutlined },
    { label: "Email", value: user?.email ?? "", icon: MailOutlined },
    { label: "Role", value: user?.role.name ?? "", icon: IdcardOutlined },
  ];

  const actionClass =
    "flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors";

  return (
    <div className="w-72 overflow-hidden rounded-xl">
      <div className="flex items-center gap-3 bg-ink px-4 py-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand text-sm font-bold text-white">
          {initials(user?.name ?? "")}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
          <p className="truncate text-xs text-white/60">{user?.email}</p>
        </div>
      </div>

      <div className="divide-y divide-zinc-100 bg-white">
        {fields.map((field) => (
          <ProfileRow key={field.label} {...field} />
        ))}
      </div>

      <div className="border-t border-zinc-100 bg-white p-2">
        <Link
          href={ROUTES.PROFILE}
          onClick={onNavigate}
          className={`${actionClass} !text-zinc-700 hover:bg-zinc-50`}
        >
          <UserOutlined />
          My profile
        </Link>
        <button type="button" onClick={handleLogout} className={`${actionClass} text-red-600 hover:bg-red-50`}>
          <LogoutOutlined />
          Sign out
        </button>
      </div>
    </div>
  );
};

const ProfileMenu = () => {
  const [open, setOpen] = useState(false);
  const { data: profile } = useCurrentUser();
  const user = profile?.user;

  return (
    <Popover
      content={<ProfileCard onNavigate={() => setOpen(false)} />}
      trigger="click"
      open={open}
      onOpenChange={setOpen}
      placement="bottomRight"
      arrow={false}
      styles={{ container: { padding: 0, overflow: "hidden", borderRadius: 12 } }}
    >
      <button
        type="button"
        className={[
          "flex cursor-pointer items-center gap-2.5 rounded-full py-1 pl-1 pr-2.5 transition-colors",
          open ? "bg-zinc-100" : "hover:bg-zinc-100",
        ].join(" ")}
      >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-red-50 text-xs font-bold text-brand">
          {initials(user?.name ?? "")}
        </span>
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-sm font-semibold text-zinc-800">{user?.name}</span>
          <span className="block text-xs text-zinc-500">{user?.role.name}</span>
        </span>
        <DownOutlined
          className={["hidden transition-transform sm:block", open ? "rotate-180" : ""].join(" ")}
          style={{ fontSize: 10, color: "#a1a1aa" }}
        />
      </button>
    </Popover>
  );
};

export const DashboardShell = ({ children }: { children: ReactNode }) => {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { collapsed, toggle } = useSidebarCollapsed();

  return (
    <div className="min-h-dvh bg-zinc-50">
      {/* Desktop sidebar */}
      <aside
        className={[
          "fixed inset-y-0 left-0 z-20 hidden transition-[width] duration-200 lg:block",
          collapsed ? "w-20" : "w-64",
        ].join(" ")}
      >
        <Sidebar collapsed={collapsed} />
      </aside>

      {/* Mobile drawer */}
      <Drawer
        placement="left"
        size={264}
        open={open}
        onClose={() => setOpen(false)}
        closable={false}
        styles={{ body: { padding: 0 } }}
      >
        <Sidebar onNavigate={() => setOpen(false)} />
      </Drawer>

      <div
        className={[
          "flex min-h-dvh flex-col transition-[padding] duration-200",
          collapsed ? "lg:pl-20" : "lg:pl-64",
        ].join(" ")}
      >
        <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b border-zinc-200 bg-white/85 px-4 backdrop-blur sm:px-8">
          <Tooltip title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            <button
              type="button"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              onClick={toggle}
              className="hidden h-9 w-9 cursor-pointer place-items-center rounded-lg text-zinc-600 hover:bg-zinc-100 lg:grid"
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </button>
          </Tooltip>
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="grid h-9 w-9 place-items-center rounded-lg text-zinc-600 hover:bg-zinc-100 lg:hidden"
          >
            <MenuOutlined />
          </button>
          <span className="font-display font-bold text-zinc-900 lg:hidden">{COMPANY.shortName}</span>
          <FontSizeControl className="ml-auto" />
          <ProfileMenu />
        </header>

        {/* Keyed on the route so each page fades in on navigation. */}
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="flex-1 px-4 py-6 sm:px-8 sm:py-8"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
};
