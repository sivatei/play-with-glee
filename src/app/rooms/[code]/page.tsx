import { RoomClient } from "@/components/multiplayer/RoomClient";
import { requireUser } from "@/lib/auth/session";
import { getRoomSnapshot } from "@/lib/multiplayer/rooms";

export default async function RoomPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalizedCode = code.trim().toUpperCase();
  const user = await requireUser(`/rooms/${normalizedCode}`);
  const initialRoom = await getRoomSnapshot(normalizedCode, user.id);

  return (
    <RoomClient
      code={normalizedCode}
      currentUserId={user.id}
      initialRoom={initialRoom}
    />
  );
}
