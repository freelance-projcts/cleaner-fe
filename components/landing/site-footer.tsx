import { COMPANY } from "@/constants/company";
import { SECTORS } from "@/constants/landing";

/** Slim strip pinned to the bottom of the single-screen landing page. */
export const SiteFooter = () => (
  <footer className="relative z-10 shrink-0 border-t border-line">
    <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-3 text-xs text-muted sm:px-8 sm:text-sm">
      <p className="hidden md:block">{SECTORS.join(" · ")}</p>
      <p>
        &copy; {new Date().getFullYear()} {COMPANY.name} &middot;{" "}
        <a
          href={COMPANY.mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="text-muted transition-colors hover:text-fg"
        >
          {COMPANY.address.line1}, {COMPANY.address.city}
        </a>
      </p>
    </div>
  </footer>
);
