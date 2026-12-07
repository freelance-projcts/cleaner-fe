import type { Metadata } from "next";

import { OverviewFeature } from "@/components/dashboard/overview-feature";

export const metadata: Metadata = { title: "Overview" };

const OverviewPage = () => <OverviewFeature />;

export default OverviewPage;
