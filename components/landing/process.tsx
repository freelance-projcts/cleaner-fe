"use client";

import { CalendarOutlined, CheckCircleOutlined, EnvironmentOutlined, TeamOutlined } from "@ant-design/icons";
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, type ComponentType } from "react";

import { Reveal } from "./reveal";
import { IMAGES, PROCESS_STEPS } from "@/constants/landing";

const STEP_ICONS: ComponentType[] = [
  EnvironmentOutlined,
  CalendarOutlined,
  TeamOutlined,
  CheckCircleOutlined,
];

const Heading = () => (
  <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-8">
    <p className="text-sm font-semibold text-brand-text">How we work</p>
    <h2 className="mt-3 max-w-[18ch] font-display text-[clamp(2.25rem,4.6vw,4rem)] font-bold leading-[1.02] tracking-[-0.03em] text-fg">
      From the first visit to a spotless routine.
    </h2>
  </div>
);

const StepCard = ({ index }: { index: number }) => {
  const step = PROCESS_STEPS[index];
  const Icon = STEP_ICONS[index];
  return (
    <div className="flex h-full flex-col justify-between gap-12 rounded-[28px] border border-line bg-raised p-8">
      {/* Colour goes on the wrapper: antd icons force `color: inherit` on themselves. */}
      <span className="grid size-12 place-items-center rounded-2xl bg-brand/10 text-xl text-brand-text">
        <Icon />
      </span>
      <div>
        <h3 className="font-display text-3xl font-bold tracking-tight text-fg">{step.title}</h3>
        <p className="mt-3 leading-relaxed text-muted">{step.body}</p>
      </div>
    </div>
  );
};

const ClosingCard = () => (
  <div className="relative h-full min-h-[320px] overflow-hidden rounded-[28px]">
    <Image src={IMAGES.hospitality.src} alt={IMAGES.hospitality.alt} fill sizes="460px" className="object-cover" />
    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
    <p className="absolute inset-x-0 bottom-0 p-8 font-display text-3xl font-bold leading-tight tracking-tight text-white">
      Then we keep it that way, shift after shift.
    </p>
  </div>
);

/** Mobile and reduced-motion layout: a plain vertical list. */
const StackedProcess = ({ className }: { className: string }) => (
  <section className={`py-24 ${className}`}>
    <Heading />
    <ol className="mx-auto mt-12 grid max-w-[1400px] gap-4 px-5 sm:px-8 md:grid-cols-2">
      {PROCESS_STEPS.map((step, index) => (
        <Reveal as="li" key={step.title} delay={(index % 2) * 0.08}>
          <StepCard index={index} />
        </Reveal>
      ))}
      <Reveal as="li">
        <ClosingCard />
      </Reveal>
    </ol>
  </section>
);

/**
 * Desktop layout: the section pins for a few screens of scrolling while the
 * steps pan sideways, with a progress line underneath.
 */
const PinnedProcess = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  // How far the track must travel so its last card lands at the right edge.
  // Measured on resize only; the per-frame value is derived, never React state.
  const distance = useMotionValue(0);
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => distance.set(Math.max(0, track.scrollWidth - window.innerWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [distance]);

  const x = useTransform(() => -scrollYProgress.get() * distance.get());

  return (
    <section ref={sectionRef} className="relative hidden h-[340vh] md:block">
      <div className="sticky top-0 flex h-[100dvh] flex-col justify-center gap-12 overflow-hidden pt-16">
        <Heading />

        <motion.ol
          ref={trackRef}
          style={{ x }}
          className="flex w-max gap-5 pl-[max(2rem,calc((100vw-1400px)/2+2rem))] pr-8"
        >
          {PROCESS_STEPS.map((step, index) => (
            <li key={step.title} className="h-[clamp(320px,44dvh,420px)] w-[min(40vw,440px)] shrink-0">
              <StepCard index={index} />
            </li>
          ))}
          <li className="h-[clamp(320px,44dvh,420px)] w-[min(40vw,440px)] shrink-0">
            <ClosingCard />
          </li>
        </motion.ol>

        <div className="mx-auto w-full max-w-[1400px] px-8">
          <div className="h-[2px] bg-line">
            <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left bg-brand" />
          </div>
        </div>
      </div>
    </section>
  );
};

export const Process = () => {
  const reduce = useReducedMotion();

  // One anchor for both layouts, so #process works whichever is showing.
  return (
    <div id="process" className="scroll-mt-16">
      {reduce ? (
        <StackedProcess className="" />
      ) : (
        <>
          <PinnedProcess />
          <StackedProcess className="md:hidden" />
        </>
      )}
    </div>
  );
};
