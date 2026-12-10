import type { Metadata } from "next";

import { SalariesFeature } from "@/components/salaries/salaries-feature";

export const metadata: Metadata = { title: "Cleaning Staff Salary" };

const SalariesPage = () => <SalariesFeature />;

export default SalariesPage;
