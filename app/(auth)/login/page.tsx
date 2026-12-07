import type { Metadata } from "next";

import LoginFeature from "@/components/auth";

export const metadata: Metadata = { title: "Staff sign in" };

const LoginPage = () => <LoginFeature />;

export default LoginPage;
