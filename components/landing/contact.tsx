"use client";

import { ArrowRightOutlined, EnvironmentOutlined } from "@ant-design/icons";

import { ParallaxImage } from "./parallax-image";
import { Reveal } from "./reveal";
import { BrandMark } from "@/components/common/brand-mark";
import { COMPANY } from "@/constants/company";
import { IMAGES } from "@/constants/landing";

export const Contact = () => (
  <section id="contact" className="scroll-mt-20 pb-24 md:pb-32">
    <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
      <Reveal>
        <h2 className="font-display text-[clamp(2.25rem,4.6vw,4rem)] font-bold leading-[1.02] tracking-[-0.03em] text-fg">
          Tell us about your site.
        </h2>
        <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-muted">
          Call the office and we will arrange a visit to plan the work and give you a quote.
        </p>

        <a
          href={COMPANY.phone.href}
          className="group mt-10 inline-flex items-center gap-4 font-display text-[clamp(2.25rem,5vw,4rem)] font-bold tracking-tight text-fg transition-colors hover:text-brand-text"
        >
          {COMPANY.phone.display}
          <ArrowRightOutlined className="text-[0.5em] transition-transform group-hover:translate-x-1" />
        </a>

        <div className="mt-10 flex flex-wrap items-start gap-x-10 gap-y-6 border-t border-line pt-8">
          <address className="flex gap-3 not-italic leading-relaxed text-muted">
            <span className="mt-0.5 text-brand-text">
              <EnvironmentOutlined />
            </span>
            <span>
              {COMPANY.name}
              <br />
              {COMPANY.address.line1}
              <br />
              {COMPANY.address.city}, {COMPANY.address.country}
            </span>
          </address>
          <a
            href={COMPANY.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full border border-line px-5 text-sm font-semibold text-fg transition-colors hover:border-fg/30 active:scale-[0.98]"
          >
            Get directions <ArrowRightOutlined className="text-xs" />
          </a>
        </div>
      </Reveal>

      <Reveal delay={0.1} className="relative">
        <ParallaxImage
          src={IMAGES.teamPortrait.src}
          alt={IMAGES.teamPortrait.alt}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="aspect-[4/3] rounded-[28px]"
        />
        <div className="absolute -right-2 -top-5 rounded-[22px] bg-surface p-2 sm:-right-5">
          <BrandMark size={64} />
        </div>
      </Reveal>
    </div>
  </section>
);
