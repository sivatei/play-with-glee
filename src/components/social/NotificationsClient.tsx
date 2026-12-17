"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CheckCheck } from "lucide-react";
import { AchievementIcon } from "@/components/progression/AchievementIcon";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ACHIEVEMENTS } from "@/types/progression";
import type { NotificationItem } from "@/types/social";

function parseAchievementNotification(title: string) {
  if (!title.startsWith("Achievement Unlocked:")) return null;
  const matched = ACHIEVEMENTS.find((a) => title.includes(a.title));
  const cleanTitle = `Achievement Unlocked: ${matched ? matched.title : title.replace("Achievement Unlocked:", "").replace(/[\u{1F300}-\u{1FAFF}]/gu, "").trim()}`;
  return {
    achievementKey: matched?.key ?? "first_victory",
    cleanTitle,
  };
}

export function NotificationsClient() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { notifications?: NotificationItem[] };
      setNotifications(data.notifications ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  async function markAllRead() {
    await fetch("/api/notifications/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    await loadNotifications();
  }

  async function markOneRead(notificationId: string) {
    await fetch("/api/notifications/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationId }),
    });
    await loadNotifications();
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Notifications
          </h1>
        </div>

        {unreadCount > 0 ? (
          <Button type="button" variant="outline" size="sm" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            Mark All Read ({unreadCount})
          </Button>
        ) : null}
      </div>

      <Card className="space-y-3">
        {loading ? (
          <p className="text-sm text-muted">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <p className="text-sm text-muted">
            You&apos;re all caught up — no notifications yet.
          </p>
        ) : (
          <div className="space-y-3">
            {notifications.map((item) => {
              const achInfo = parseAchievementNotification(item.title);
              return (
              <div
                key={item.id}
                className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${
                  item.isRead
                    ? "border-line bg-surface-soft/40"
                    : "border-primary/40 bg-primary/5"
                }`}
              >
                <div className="flex items-start gap-3">
                  {achInfo ? (
                    <AchievementIcon
                      achievementKey={achInfo.achievementKey}
                      className="h-11 w-11 shrink-0"
                    />
                  ) : null}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge
                        tone={
                          achInfo
                            ? "amber"
                            : item.type === "room_invite"
                              ? "primary"
                              : item.type === "friend_accepted"
                                ? "secondary"
                                : "indigo"
                        }
                      >
                        {achInfo
                          ? "Achievement"
                          : item.type === "room_invite"
                            ? "Room Invite"
                            : item.type === "friend_accepted"
                              ? "Friend Added"
                              : "Friend Request"}
                      </Badge>
                      {!item.isRead ? (
                        <span className="h-2 w-2 rounded-full bg-primary" />
                      ) : null}
                    </div>
                    <p className="font-display text-base font-extrabold text-ink">
                      {achInfo ? achInfo.cleanTitle : item.title}
                    </p>
                    {item.body ? (
                      <p className="text-xs text-muted">{item.body}</p>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {item.linkUrl ? (
                    <Link
                      href={item.linkUrl}
                      onClick={() => {
                        if (!item.isRead) void markOneRead(item.id);
                      }}
                      className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover"
                    >
                      {item.type === "room_invite" ? "Join Room" : "Open"}
                    </Link>
                  ) : null}
                  {!item.isRead ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => markOneRead(item.id)}
                    >
                      Mark Read
                    </Button>
                  ) : null}
                </div>
              </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
