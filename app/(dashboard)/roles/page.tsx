import type { Metadata } from "next";

import { RolesFeature } from "@/components/roles/roles-feature";

export const metadata: Metadata = { title: "Roles & Permissions" };

const RolesPage = () => <RolesFeature />;

export default RolesPage;
