"use client";

import { PhoneOutlined } from "@ant-design/icons";
import Link from "next/link";

import { BrandMark, Wordmark } from "@/components/common/brand-mark";
import { COMPANY } from "@/constants/company";
import ROUTES from "@/constants/routes";

export const SiteHeader = () => (
  <header className="relative z-10 shrink-0 border-b border-line">
    <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-6 px-5 sm:px-8">
      <span className="flex items-center gap-3">
        <BrandMark size={36} />
        <Wordmark className="hidden text-[15px] sm:flex" />
      </span>

      <div className="ml-auto flex items-center gap-2">
        <a
          href={COMPANY.phone.href}
          className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-line px-4 text-sm font-medium text-fg transition-colors hover:border-fg/30 active:scale-[0.98]"
        >
          <PhoneOutlined />
          <span className="hidden sm:inline">{COMPANY.phone.display}</span>
          <span className="sm:hidden">Call</span>
        </a>
        <Link
          href={ROUTES.LOGIN}
          className="inline-flex h-10 items-center whitespace-nowrap rounded-full bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover active:scale-[0.98]"
        >
          Staff login
        </Link>
      </div>
    </div>
  </header>
);
