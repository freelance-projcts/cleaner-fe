"use client";

import { ArrowRightOutlined, PhoneOutlined } from "@ant-design/icons";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

import { BrandMark } from "@/components/common/brand-mark";
import { COMPANY } from "@/constants/company";
import { IMAGES } from "@/constants/landing";
import ROUTES from "@/constants/routes";

const EASE = [0.22, 1, 0.36, 1] as const;

export const Hero = () => {
  const reduce = useReducedMotion();

  // The squeegee pass: a red blade wipes the dusty photo clean, left to right.
  // 0 = all dusty, 1 = all clean.
  const wipe = useMotionValue(0);
  useEffect(() => {
    if (reduce) {
      wipe.set(1);
      return;
    }
    const controls = animate(wipe, 1, { duration: 1.9, delay: 0.6, ease: [0.65, 0, 0.35, 1] });
    return () => controls.stop();
  }, [reduce, wipe]);
  const cleanClip = useTransform(wipe, (v) => `inset(0 ${100 - v * 100}% 0 0)`);
  const bladeX = useTransform(wipe, (v) => `${v * 100}%`);
  const bladeOpacity = useTransform(wipe, [0, 0.04, 0.94, 1], [0, 1, 1, 0]);

  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay, ease: EASE },
        };

  return (
    <main className="relative min-h-0 flex-1">
      <div aria-hidden className="bg-grid pointer-events-none absolute inset-0" />

      <div className="relative mx-auto flex h-full max-w-[1400px] flex-col gap-6 px-5 py-6 sm:px-8 lg:grid lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16 lg:py-10">
        <div className="shrink-0">
          <motion.h1
            {...enter(0.1)}
            className="font-display text-[clamp(2.25rem,min(6vw,9vh),5.5rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-fg"
          >
            Spotless spaces,
            <br />
            <span className="text-brand-text">every single shift.</span>
          </motion.h1>

          <motion.p
            {...enter(0.25)}
            className="mt-4 max-w-[44ch] text-base leading-relaxed text-muted lg:mt-6 lg:text-lg"
          >
            Trained, uniformed cleaning teams for offices, factories, hospitals and homes, managed from our office in{" "}
            {COMPANY.address.city}.
          </motion.p>

          <motion.div {...enter(0.4)} className="mt-6 flex flex-wrap items-center gap-3 lg:mt-9">
            <Link
              href={ROUTES.LOGIN}
              className="inline-flex h-12 items-center gap-2.5 whitespace-nowrap rounded-full bg-brand px-6 font-semibold text-white transition-colors hover:bg-brand-hover active:scale-[0.98]"
            >
              Open staff portal <ArrowRightOutlined className="text-xs" />
            </Link>
            <a
              href={COMPANY.phone.href}
              className="inline-flex h-12 items-center gap-2.5 whitespace-nowrap rounded-full border border-line px-6 font-semibold text-fg transition-colors hover:border-fg/30 active:scale-[0.98]"
            >
              <PhoneOutlined /> Call {COMPANY.phone.display}
            </a>
          </motion.div>
        </div>

        <div className="relative min-h-0 flex-1 lg:h-full lg:max-h-[640px]">
          <div className="relative h-full overflow-hidden rounded-[28px] bg-tile">
            {/* Before: the same photo, dulled and hazed. */}
            <Image
              src={IMAGES.heroTeam.src}
              alt=""
              fill
              loading="eager"
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover blur-[2px] brightness-90 contrast-75 grayscale"
            />
            <div aria-hidden className="absolute inset-0 bg-zinc-500/30 mix-blend-multiply" />
            {/* After: revealed by the wipe. */}
            <motion.div style={{ clipPath: cleanClip }} className="absolute inset-0">
              <Image
                src={IMAGES.heroTeam.src}
                alt={IMAGES.heroTeam.alt}
                fill
                preload
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            </motion.div>

            {/* The blade rides the clean edge (transform only). */}
            <motion.div aria-hidden style={{ x: bladeX, opacity: bladeOpacity }} className="absolute inset-0">
              <div className="absolute inset-y-0 left-0 w-[3px] -translate-x-1/2 bg-brand shadow-[0_0_28px_6px_rgba(227,19,27,0.5)]" />
            </motion.div>
          </div>

          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.6, rotate: -12 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 160, damping: 16, delay: 2.2 }}
            className="absolute bottom-3 left-3 hidden rounded-[22px] bg-surface p-2 shadow-[0_20px_50px_-20px_rgba(12,12,15,0.35)] sm:block"
          >
            <BrandMark size={64} />
          </motion.div>
        </div>
      </div>
    </main>
  );
};
