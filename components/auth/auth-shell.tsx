"use client";

import { EnvironmentOutlined, PhoneOutlined } from "@ant-design/icons";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { BrandMark, Wordmark } from "@/components/common/brand-mark";
import { COMPANY } from "@/constants/company";
import { IMAGES } from "@/constants/landing";
import ROUTES from "@/constants/routes";

type AuthShellProps = {
  title: string;
  subtitle: string;
  /** Line shown below the form. */
  footer?: ReactNode;
  children: ReactNode;
};

export const AuthShell = ({ title, subtitle, footer, children }: AuthShellProps) => {
  return (
    <div className="w-full bg-white text-zinc-900 lg:grid lg:min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      {/* Photo panel, large screens only */}
      <section className="relative hidden overflow-hidden bg-ink lg:block">
        <Image
          src={IMAGES.teamPortrait.src}
          alt={IMAGES.teamPortrait.alt}
          fill
          preload
          sizes="55vw"
          className="object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/10" />

        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link href={ROUTES.HOME} className="flex items-center gap-3 !text-white">
            <BrandMark size={44} />
            <Wordmark className="text-xl" />
          </Link>

          <div className="max-w-md">
            <h2 className="font-display text-4xl font-bold leading-[1.1] tracking-tight">
              The staff portal behind every clean shift.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/75">
              Manage employees, branches and access for {COMPANY.name} in one place.
            </p>

            <div className="mt-10 space-y-2 text-sm text-white/70">
              <p className="flex items-center gap-2">
                <EnvironmentOutlined /> {COMPANY.address.line1}, {COMPANY.address.city}
              </p>
              <p className="flex items-center gap-2">
                <PhoneOutlined /> {COMPANY.phone.display}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Form panel */}
      <section className="flex min-h-dvh w-full items-center justify-center px-5 py-10 lg:min-h-0">
        <div className="w-full max-w-sm">
          <Link href={ROUTES.HOME} className="mb-8 flex items-center gap-3 lg:hidden">
            <BrandMark size={40} />
            <Wordmark className="text-lg" />
          </Link>

          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>

          <div className="mt-8">{children}</div>

          {footer ? <div className="mt-6 text-center text-sm text-zinc-500">{footer}</div> : null}
        </div>
      </section>
    </div>
  );
};
