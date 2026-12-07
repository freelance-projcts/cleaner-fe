import type { Metadata } from "next";

import { ProfileFeature } from "@/components/profile/profile-feature";

export const metadata: Metadata = { title: "My profile" };

const ProfilePage = () => <ProfileFeature />;

export default ProfilePage;
