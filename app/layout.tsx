import "./globals.css";

import type { Metadata } from "next";
import { Geist, Sora } from "next/font/google";

import { RootProvider } from "@/components/layout/root-provider";
import { COMPANY } from "@/constants/company";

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
    <html lang="en" className={`${geist.variable} ${sora.variable}`}>
      <body>
        <RootProvider>{children}</RootProvider>
      </body>
    </html>
  );
};

export default RootLayout;
