import type { Metadata } from "next";

import { BranchesFeature } from "@/components/branches/branches-feature";

export const metadata: Metadata = { title: "Branches" };

const BranchesPage = () => <BranchesFeature />;

export default BranchesPage;
