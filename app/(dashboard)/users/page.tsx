import type { Metadata } from "next";

import { UsersFeature } from "@/components/users/users-feature";

export const metadata: Metadata = { title: "Users" };

const UsersPage = () => <UsersFeature />;

export default UsersPage;
