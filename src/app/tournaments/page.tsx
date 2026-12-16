import { TournamentsClient } from "@/components/community/TournamentsClient";
import { requireUser } from "@/lib/auth/session";

export default async function TournamentsPage() {
  await requireUser("/tournaments");
  return <TournamentsClient />;
}
