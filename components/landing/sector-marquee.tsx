import { SECTORS } from "@/constants/landing";

/** The one marquee on the page: the kinds of sites Sahaja cleans. CSS only; still for reduced motion. */
export const SectorMarquee = () => (
  <section aria-label="Sites we clean" className="overflow-hidden border-y border-line py-7">
    <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
      {[0, 1].map((copy) => (
        <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
          {SECTORS.map((sector) => (
            <li
              key={sector}
              className="flex items-center gap-10 pr-10 font-display text-4xl font-bold tracking-tight text-fg md:text-6xl"
            >
              {sector}
              <span aria-hidden className="size-3 rotate-45 rounded-[3px] bg-brand md:size-4" />
            </li>
          ))}
        </ul>
      ))}
    </div>
  </section>
);
