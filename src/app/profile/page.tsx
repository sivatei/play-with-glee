import { ProfileEditor } from "@/components/profile/ProfileEditor";
import { requireUser } from "@/lib/auth/session";
import { getUserProgression } from "@/lib/progression/engine";

export default async function ProfilePage() {
  const user = await requireUser("/profile");
  const progression = await getUserProgression(user.id);

  return (
    <ProfileEditor initialUser={user} initialProgression={progression} />
  );
}
