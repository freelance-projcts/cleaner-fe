import { ArrowRightOutlined } from "@ant-design/icons";
import { Skeleton } from "antd";
import Link from "next/link";
import type { ComponentType, CSSProperties } from "react";

type StatCardProps = {
  label: string;
  value: number | undefined;
  icon: ComponentType<{ style?: CSSProperties }>;
  color: string;
  bg: string;
  href: string;
  loading?: boolean;
};

/** One headline number. Deliberately not a chart: a single value reads best as text. */
export const StatCard = ({ label, value, icon: Icon, color, bg, href, loading }: StatCardProps) => (
  <Link
    href={href}
    className="group flex flex-col justify-between gap-6 rounded-2xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300"
  >
    <div className="flex items-center justify-between">
      <span className="grid h-10 w-10 place-items-center rounded-xl" style={{ backgroundColor: bg }}>
        <Icon style={{ color, fontSize: 18 }} />
      </span>
      <span className="text-zinc-300 transition group-hover:translate-x-0.5 group-hover:text-zinc-500">
        <ArrowRightOutlined />
      </span>
    </div>
    <div>
      {loading || value === undefined ? (
        <Skeleton.Input active size="small" className="!mb-1 !h-8 !w-16 !min-w-0" />
      ) : (
        <p className="font-display text-3xl font-bold tabular-nums tracking-tight text-zinc-900">
          {value.toLocaleString()}
        </p>
      )}
      <p className="mt-1 text-sm text-zinc-500">{label}</p>
    </div>
  </Link>
);
