"use client";

import {
  ArrowRightOutlined,
  BankOutlined,
  ExperimentOutlined,
  MedicineBoxOutlined,
  PhoneOutlined,
} from "@ant-design/icons";
import type { ComponentType, ReactNode } from "react";

import { ParallaxImage } from "./parallax-image";
import { Reveal } from "./reveal";
import { COMPANY } from "@/constants/company";
import { IMAGES } from "@/constants/landing";

const TextCell = ({
  icon: Icon,
  title,
  children,
}: {
  icon: ComponentType;
  title: string;
  children: ReactNode;
}) => (
  <div className="flex h-full flex-col justify-between gap-10 rounded-[28px] border border-line bg-raised p-7">
    {/* Colour goes on the wrapper: antd icons force `color: inherit` on themselves. */}
    <span className="text-2xl text-brand-text">
      <Icon />
    </span>
    <div>
      <h3 className="font-display text-2xl font-bold tracking-tight text-fg">{title}</h3>
      <p className="mt-2 max-w-[42ch] leading-relaxed text-muted">{children}</p>
    </div>
  </div>
);

const PhotoCell = ({
  image,
  sizes,
  title,
  children,
  className = "",
}: {
  image: { src: string; alt: string };
  sizes: string;
  title: string;
  children: ReactNode;
  className?: string;
}) => (
  <div className={`relative h-full overflow-hidden rounded-[28px] ${className}`}>
    <div className="absolute inset-0">
      <ParallaxImage src={image.src} alt={image.alt} sizes={sizes} className="h-full" />
    </div>
    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
    <div className="absolute inset-x-0 bottom-0 p-7 text-white">
      <h3 className="font-display text-2xl font-bold tracking-tight md:text-3xl">{title}</h3>
      <p className="mt-2 max-w-[46ch] leading-relaxed text-white/80">{children}</p>
    </div>
  </div>
);

/** Bento of what Sahaja cleans. Copy is a starting point for the client to confirm. */
export const Services = () => (
  <section id="services" className="scroll-mt-20 py-24 md:py-32">
    <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
      <Reveal className="grid gap-6 md:grid-cols-[1.1fr_1fr] md:items-end">
        <h2 className="font-display text-[clamp(2.25rem,4.6vw,4rem)] font-bold leading-[1.02] tracking-[-0.03em] text-fg">
          One team for every kind of space.
        </h2>
        <p className="max-w-[52ch] text-lg leading-relaxed text-muted md:justify-self-end">
          Regular contracts or a single deep clean. Each site gets a plan, a trained crew and a supervisor who checks
          the work.
        </p>
      </Reveal>

      <div className="mt-14 grid auto-rows-[minmax(260px,auto)] gap-4 md:grid-cols-6 md:gap-5">
        <Reveal className="min-h-[420px] md:col-span-4 md:row-span-2">
          <PhotoCell image={IMAGES.floor} sizes="(min-width: 768px) 66vw, 100vw" title="Offices and commercial buildings">
            Workspaces, washrooms, kitchens and common areas, cleaned on a schedule built around your hours.
          </PhotoCell>
        </Reveal>

        <Reveal className="md:col-span-2" delay={0.08}>
          <TextCell icon={ExperimentOutlined} title="Factories and warehouses">
            Production floors, canteens and amenities kept clean, safe and ready for the next shift.
          </TextCell>
        </Reveal>

        <Reveal className="md:col-span-2" delay={0.16}>
          <TextCell icon={MedicineBoxOutlined} title="Hospitals and clinics">
            Careful, routine hygiene for wards, corridors and waiting areas.
          </TextCell>
        </Reveal>

        <Reveal className="min-h-[340px] md:col-span-2">
          <PhotoCell image={IMAGES.facade} sizes="(min-width: 768px) 33vw, 100vw" title="Glass and facades">
            Windows and exteriors, from shopfronts to high-rise glass.
          </PhotoCell>
        </Reveal>

        <Reveal className="md:col-span-4" delay={0.08}>
          <div className="flex h-full flex-col justify-between gap-10 rounded-[28px] bg-brand p-7 text-white md:p-9">
            <BankOutlined className="text-2xl" />
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h3 className="font-display text-2xl font-bold tracking-tight md:text-4xl">
                  Banks, schools, hotels and homes.
                </h3>
                <p className="mt-2 max-w-[46ch] leading-relaxed text-white/85">
                  Deep cleans, move-in cleans and one-off jobs too. Tell us the site and we will plan the rest.
                </p>
              </div>
              <a
                href={COMPANY.phone.href}
                className="inline-flex h-12 items-center gap-2.5 whitespace-nowrap rounded-full bg-white px-6 font-semibold text-ink transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <PhoneOutlined /> Book a visit <ArrowRightOutlined className="text-xs" />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);
