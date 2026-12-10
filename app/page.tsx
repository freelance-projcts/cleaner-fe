import { Hero } from "@/components/landing/hero";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";

/** One screen, no scroll: the public face of the staff portal. */
const HomePage = () => (
  <div className="landing flex h-dvh flex-col overflow-hidden bg-surface font-sans text-fg">
    <SiteHeader />
    <Hero />
    <SiteFooter />
  </div>
);

export default HomePage;
