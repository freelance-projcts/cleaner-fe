import { Contact } from "@/components/landing/contact";
import { Hero } from "@/components/landing/hero";
import { Manifesto } from "@/components/landing/manifesto";
import { Process } from "@/components/landing/process";
import { SectorMarquee } from "@/components/landing/sector-marquee";
import { Services } from "@/components/landing/services";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";

const HomePage = () => (
  <div className="landing min-h-dvh bg-surface font-sans text-fg">
    <SiteHeader />
    <main>
      <Hero />
      <SectorMarquee />
      <Services />
      <Process />
      <Manifesto />
      <Contact />
    </main>
    <SiteFooter />
  </div>
);

export default HomePage;
