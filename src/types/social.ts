export type PresenceStatus = "Online" | "In-Game" | "Offline";

export interface SocialPlayerSummary {
  userId: string;
  playerId: string;
  username: string;
  avatarId: string;
  presence: PresenceStatus;
}

export interface FriendRequestItem {
  friendshipId: string;
  direction: "incoming" | "outgoing";
  user: SocialPlayerSummary;
  createdAt: string;
}

export interface RecentlyPlayedItem {
  user: SocialPlayerSummary;
  lastGameSlug: string;
  lastPlayedAt: string;
}

export interface DirectMessageItem {
  id: string;
  senderId: string;
  recipientId: string;
  body: string;
  createdAt: string;
  readAt: string | null;
}

export interface ConversationSummary {
  friend: SocialPlayerSummary;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
}

export interface NotificationItem {
  id: string;
  type: "friend_request" | "friend_accepted" | "room_invite";
  title: string;
  body: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}
