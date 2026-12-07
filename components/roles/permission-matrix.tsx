"use client";

import { Checkbox, Tooltip } from "antd";

import { MODULE_LABELS, type PermissionKey } from "@/constants/permissions";
import type { PermissionModule } from "@/lib/api/roles";

type PermissionMatrixProps = {
  modules: PermissionModule[];
  /** Keys currently ticked (the draft). */
  value: PermissionKey[];
  onChange: (next: PermissionKey[]) => void;
  /** Whole matrix read-only (super admin role, or no assign permission). */
  disabled?: boolean;
  /** Per-key lock, e.g. keys you don't hold and so can't grant. Returns the reason. */
  lockReason?: (key: PermissionKey) => string | null;
};

/** Short verb shown on each checkbox ("users.view" -> "View"). */
const actionLabel = (key: string) => {
  const action = key.split(".")[1] ?? key;
  return action === "assign_permissions" ? "Assign permissions" : action.charAt(0).toUpperCase() + action.slice(1);
};

export const PermissionMatrix = ({ modules, value, onChange, disabled, lockReason }: PermissionMatrixProps) => {
  const granted = new Set(value);

  const toggle = (key: PermissionKey, checked: boolean) => {
    const next = new Set(granted);
    if (checked) next.add(key);
    else next.delete(key);
    onChange([...next]);
  };

  const toggleModule = (module: PermissionModule, checked: boolean) => {
    const next = new Set(granted);
    for (const { key } of module.permissions) {
      // Locked keys keep their current state either way.
      if (lockReason?.(key)) continue;
      if (checked) next.add(key);
      else next.delete(key);
    }
    onChange([...next]);
  };

  return (
    <div className="@container divide-y divide-zinc-100">
      {modules.map((module) => {
        const keys = module.permissions.map((p) => p.key);
        const count = keys.filter((key) => granted.has(key)).length;
        const editableKeys = keys.filter((key) => !lockReason?.(key));

        return (
          <div key={module.module} className="grid gap-3 py-4 @xl:grid-cols-[180px_1fr] @xl:gap-6">
            <div className="flex items-start justify-between gap-3 @xl:block">
              <p className="font-medium text-zinc-900">{MODULE_LABELS[module.module] ?? module.module}</p>
              <Checkbox
                className="!mt-1 !text-xs !text-zinc-500"
                checked={count === keys.length}
                indeterminate={count > 0 && count < keys.length}
                disabled={disabled || editableKeys.length === 0}
                onChange={(e) => toggleModule(module, e.target.checked)}
              >
                {count}/{keys.length} granted
              </Checkbox>
            </div>

            <div className="flex flex-wrap gap-2">
              {module.permissions.map((permission) => {
                const locked = lockReason?.(permission.key) ?? null;
                const checked = granted.has(permission.key);
                return (
                  <Tooltip key={permission.key} title={locked ?? permission.description}>
                    {/* antd's Checkbox root is itself a <label>, so it doubles as the chip. */}
                    <Checkbox
                      checked={checked}
                      disabled={disabled || Boolean(locked)}
                      onChange={(e) => toggle(permission.key, e.target.checked)}
                      className={[
                        "!m-0 rounded-lg border !px-3 !py-1.5 text-sm transition-colors",
                        checked ? "border-red-200 bg-red-50" : "border-zinc-200",
                        disabled || locked ? "" : "hover:border-zinc-300",
                      ].join(" ")}
                    >
                      {actionLabel(permission.key)}
                    </Checkbox>
                  </Tooltip>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
