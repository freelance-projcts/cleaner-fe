import "./globals.css";

import type { Metadata } from "next";
import { Geist, Sora } from "next/font/google";
import Script from "next/script";

import { RootProvider } from "@/components/layout/root-provider";
import { COMPANY } from "@/constants/company";
import { FONT_SCALE_INIT_SCRIPT } from "@/lib/font-scale-config";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const sora = Sora({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-sora" });

export const metadata: Metadata = {
  title: {
    default: COMPANY.name,
    template: `%s | ${COMPANY.name}`,
  },
  description: `Trained, uniformed cleaning teams for offices, factories, hospitals and homes. ${COMPANY.address.line1}, ${COMPANY.address.city}.`,
};

const RootLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    // suppressHydrationWarning: the inline script may set the saved text size on <html> before React hydrates.
    <html lang="en" className={`${geist.variable} ${sora.variable}`} suppressHydrationWarning>
      <body>
        {/* Applies the saved text size early so the page doesn't render at the default size and jump. */}
        <Script id="font-scale-init" strategy="beforeInteractive">
          {FONT_SCALE_INIT_SCRIPT}
        </Script>
        <RootProvider>{children}</RootProvider>
      </body>
    </html>
  );
};

export default RootLayout;
