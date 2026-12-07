"use client";

import { PhoneOutlined } from "@ant-design/icons";
import { motion, useScroll, useSpring } from "motion/react";
import Link from "next/link";

import { BrandMark, Wordmark } from "@/components/common/brand-mark";
import { COMPANY } from "@/constants/company";
import ROUTES from "@/constants/routes";

const LINKS = [
  { label: "Services", href: "#services" },
  { label: "How we work", href: "#process" },
  { label: "Contact", href: "#contact" },
];

export const SiteHeader = () => {
  const { scrollYProgress } = useScroll();
  // Smoothed so the progress line glides instead of stepping with the wheel.
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="glass border-b border-line">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-6 px-5 sm:px-8">
          <a href="#top" className="flex items-center gap-3" aria-label={`${COMPANY.name}, back to top`}>
            <BrandMark size={36} />
            <Wordmark className="hidden text-[15px] sm:flex" />
          </a>

          <nav aria-label="Sections" className="ml-auto hidden items-center gap-8 text-sm md:flex">
            {LINKS.map((link) => (
              <a key={link.href} href={link.href} className="text-muted transition-colors hover:text-fg">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 md:ml-2">
            <Link
              href={ROUTES.LOGIN}
              className="inline-flex h-10 items-center whitespace-nowrap rounded-full border border-line px-4 text-sm font-medium text-fg transition-colors hover:border-fg/30 active:scale-[0.98]"
            >
              Staff login
            </Link>
            <a
              href={COMPANY.phone.href}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover active:scale-[0.98]"
            >
              <PhoneOutlined />
              <span className="hidden sm:inline">{COMPANY.phone.display}</span>
              <span className="sm:hidden">Call</span>
            </a>
          </div>
        </div>
      </div>
      <motion.div aria-hidden style={{ scaleX: progress }} className="h-[2px] origin-left bg-brand" />
    </header>
  );
};
