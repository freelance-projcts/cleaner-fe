import type { Metadata } from "next";

import { EmployeesFeature } from "@/components/employees/employees-feature";

export const metadata: Metadata = { title: "Employees" };

type EmployeesPageProps = {
  searchParams: Promise<{ branchId?: string | string[] }>;
};

// The Branches page links here as /employees?branchId=... to pre-filter.
const EmployeesPage = async ({ searchParams }: EmployeesPageProps) => {
  const { branchId } = await searchParams;
  return <EmployeesFeature initialBranchId={typeof branchId === "string" ? branchId : undefined} />;
};

export default EmployeesPage;
