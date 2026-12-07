import type { Metadata } from "next";

import { SystemConfigsFeature } from "@/components/system-configs/system-configs-feature";

export const metadata: Metadata = { title: "System Configs" };

const SystemConfigsPage = () => <SystemConfigsFeature />;

export default SystemConfigsPage;
