import type { Metadata } from "next";

import { AuthGate } from "@/components/auth/auth-gate";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

// The portal is private: keep it out of search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <AuthGate>
      <DashboardShell>{children}</DashboardShell>
    </AuthGate>
  );
};

export default DashboardLayout;
