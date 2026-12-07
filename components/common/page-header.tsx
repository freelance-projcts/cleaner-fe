import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: string;
  /** Primary action(s), right-aligned on wide screens. */
  actions?: ReactNode;
};

export const PageHeader = ({ title, description, actions }: PageHeaderProps) => (
  <div className="flex flex-wrap items-end justify-between gap-4">
    <div className="min-w-0">
      <h1 className="font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">{title}</h1>
      {description ? <p className="mt-1 max-w-[65ch] text-sm text-zinc-500">{description}</p> : null}
    </div>
    {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
  </div>
);

/** White surface every portal page puts its toolbar + table in. */
export const Panel = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(12,12,15,0.04)] sm:p-6 ${className}`}>
    {children}
  </div>
);
