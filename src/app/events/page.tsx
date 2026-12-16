import { EventsClient } from "@/components/community/EventsClient";
import { requireUser } from "@/lib/auth/session";

export default async function EventsPage() {
  await requireUser("/events");
  return <EventsClient />;
}
