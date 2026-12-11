"use client";

import { Tooltip } from "antd";

import { useFontSize } from "@/lib/font-size";

const buttonClass =
  "grid h-8 min-w-8 cursor-pointer place-items-center rounded-md px-1.5 font-semibold text-zinc-700 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:text-zinc-300 disabled:hover:bg-transparent";

/** A− / 100% / A+ buttons that change the text size on every screen. */
export const FontSizeControl = ({ className = "" }: { className?: string }) => {
  const { scale, canDecrease, canIncrease, decrease, increase, reset } = useFontSize();

  return (
    <div
      role="group"
      aria-label="Text size"
      className={`flex items-center gap-0.5 rounded-lg bg-zinc-100 p-0.5 text-sm ${className}`}
    >
      <Tooltip title="Smaller text">
        <button type="button" aria-label="Decrease text size" onClick={decrease} disabled={!canDecrease} className={buttonClass}>
          <span className="text-xs">A−</span>
        </button>
      </Tooltip>
      <Tooltip title="Reset text size">
        <button type="button" aria-label="Reset text size" onClick={reset} className={`${buttonClass} tabular-nums text-xs`}>
          {Math.round(scale * 100)}%
        </button>
      </Tooltip>
      <Tooltip title="Larger text">
        <button type="button" aria-label="Increase text size" onClick={increase} disabled={!canIncrease} className={buttonClass}>
          <span className="text-base">A+</span>
        </button>
      </Tooltip>
    </div>
  );
};
