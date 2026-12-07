import Link from "next/link";

import { BrandMark, Wordmark } from "@/components/common/brand-mark";
import { COMPANY } from "@/constants/company";
import ROUTES from "@/constants/routes";

export const SiteFooter = () => (
  <footer className="overflow-hidden border-t border-line pt-14">
    <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <BrandMark size={40} />
          <Wordmark className="text-base" />
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted">
          <a href="#services" className="text-muted transition-colors hover:text-fg">
            Services
          </a>
          <a href="#process" className="text-muted transition-colors hover:text-fg">
            How we work
          </a>
          <a href="#contact" className="text-muted transition-colors hover:text-fg">
            Contact
          </a>
          <Link href={ROUTES.LOGIN} className="text-muted transition-colors hover:text-fg">
            Staff login
          </Link>
        </nav>
      </div>

      <p
        aria-hidden
        className="mt-14 select-none font-display text-[19vw] font-extrabold leading-[0.78] tracking-[-0.06em] text-brand xl:text-[17rem]"
      >
        SAHAJA
      </p>

      <div className="flex flex-wrap justify-between gap-3 border-t border-line py-6 text-sm text-muted">
        <p>
          &copy; {new Date().getFullYear()} {COMPANY.name}
        </p>
        <p>
          {COMPANY.address.line1}, {COMPANY.address.city} &middot;{" "}
          <a href={COMPANY.phone.href} className="text-muted transition-colors hover:text-fg">
            {COMPANY.phone.display}
          </a>
        </p>
      </div>
    </div>
  </footer>
);
