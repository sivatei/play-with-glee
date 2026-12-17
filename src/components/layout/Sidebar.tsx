"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentType } from "react";
import {
  Award,
  Bell,
  Calendar,
  Grid2x2,
  Loader2,
  LogOut,
  Menu,
  MessageCircle,
  Settings,
  Shield,
  Swords,
  Trophy,
  User,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { ACCOUNT_NAV, MAIN_NAV } from "@/lib/navigation";

type IconType = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

const ICONS: Record<string, IconType> = {
  "/": Grid2x2,
  "/matchmaking": Swords,
  "/friends": Users,
  "/messages": MessageCircle,
  "/leaderboards": Award,
  "/tournaments": Trophy,
  "/events": Calendar,
  "/notifications": Bell,
  "/profile": User,
  "/settings": Settings,
  "/moderation": Shield,
};

function useIsActive() {
  const pathname = usePathname();
  return (href: string) => {
    if (href === "/") {
      return (
        pathname === "/" ||
        pathname.startsWith("/games") ||
        pathname.startsWith("/play") ||
        pathname.startsWith("/rooms")
      );
    }
    return pathname.startsWith(href);
  };
}

interface SocialBadges {
  friendRequests: number;
  unreadMessages: number;
  unreadNotifications: number;
  claimableEvents: number;
}

const EMPTY_BADGES: SocialBadges = {
  friendRequests: 0,
  unreadMessages: 0,
  unreadNotifications: 0,
  claimableEvents: 0,
};

function useSocialBadges(enabled: boolean): SocialBadges {
  const pathname = usePathname();
  const [badges, setBadges] = useState<SocialBadges>(EMPTY_BADGES);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/social/badges", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as Partial<SocialBadges>;
        if (!cancelled) {
          setBadges({
            friendRequests: Number(data.friendRequests ?? 0),
            unreadMessages: Number(data.unreadMessages ?? 0),
            unreadNotifications: Number(data.unreadNotifications ?? 0),
            claimableEvents: Number(data.claimableEvents ?? 0),
          });
        }
      } catch {
        // Ignore transient polling errors
      }
    }

    void load();
    const timer = setInterval(() => void load(), 8000);
    const onFocus = () => void load();
    window.addEventListener("focus", onFocus);
    window.addEventListener("glee:badges-refresh", onFocus);

    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("glee:badges-refresh", onFocus);
    };
  }, [enabled, pathname]);

  return enabled ? badges : EMPTY_BADGES;
}

function NavLink({
  href,
  label,
  active,
  loading = false,
  alertCount = 0,
  onClick,
}: {
  href: string;
  label: string;
  active: boolean;
  loading?: boolean;
  alertCount?: number;
  onClick?: () => void;
}) {
  const Icon = ICONS[href] ?? Grid2x2;
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
        active
          ? "bg-primary/12 text-primary"
          : loading
            ? "bg-surface-soft text-ink"
            : "text-muted hover:bg-surface-soft hover:text-ink"
      }`}
    >
      <span className="flex items-center gap-3">
        {loading ? (
          <Loader2
            className="h-[18px] w-[18px] shrink-0 animate-spin text-primary"
            aria-hidden={true}
          />
        ) : (
          <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden={true} />
        )}
        {label}
      </span>
      {alertCount > 0 ? (
        <span
          className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[11px] font-extrabold text-white shadow-sm"
          aria-label={`${alertCount} new`}
        >
          {alertCount > 99 ? "99+" : alertCount}
        </span>
      ) : null}
    </Link>
  );
}

function SidebarContent({
  badges,
  onNavigate,
}: {
  badges: SocialBadges;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const isActive = useIsActive();
  const { user, logout } = useAuth();
  const isModerator = user?.role === "moderator" || user?.role === "admin";
  const [pendingNav, setPendingNav] = useState<{
    from: string;
    to: string;
  } | null>(null);
  const activePendingHref =
    pendingNav && pendingNav.from === pathname && pendingNav.to !== pathname
      ? pendingNav.to
      : null;

  function handleNavClick(href: string) {
    if (href !== pathname) {
      setPendingNav({ from: pathname, to: href });
    }
    onNavigate?.();
  }

  function countFor(href: string): number {
    if (href === "/friends") return badges.friendRequests;
    if (href === "/messages") return badges.unreadMessages;
    if (href === "/notifications") return badges.unreadNotifications;
    if (href === "/events") return badges.claimableEvents;
    return 0;
  }

  return (
    <div className="flex h-full flex-col gap-5 p-4">
      <Link
        href="/"
        onClick={onNavigate}
        className="flex items-center gap-2.5 rounded-2xl px-1.5 py-1"
      >
        <BrandLogo />
      </Link>

      <nav aria-label="Main" className="space-y-1">
        {MAIN_NAV.map((item) => (
          <NavLink
            key={item.href}
            {...item}
            active={isActive(item.href)}
            loading={activePendingHref === item.href}
            alertCount={countFor(item.href)}
            onClick={() => handleNavClick(item.href)}
          />
        ))}
      </nav>

      <div className="mt-auto space-y-3">
        {user ? (
          <>
            <nav aria-label="Account" className="space-y-1 border-t border-line pt-3">
              {ACCOUNT_NAV.map((item) => (
                <NavLink
                  key={item.href}
                  {...item}
                  active={isActive(item.href)}
                  loading={activePendingHref === item.href}
                  alertCount={countFor(item.href)}
                  onClick={() => handleNavClick(item.href)}
                />
              ))}
              {isModerator ? (
                <NavLink
                  href="/moderation"
                  label="Moderation"
                  active={isActive("/moderation")}
                  loading={activePendingHref === "/moderation"}
                  onClick={() => handleNavClick("/moderation")}
                />
              ) : null}
            </nav>

            <div className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface-soft/60 p-2.5">
              <Link
                href="/profile"
                onClick={onNavigate}
                className="flex min-w-0 items-center gap-2.5"
              >
                <PlayerAvatar
                  avatarId={user.avatarId}
                  size="xs"
                  frameKey={user.equippedFrame}
                />
                <span className="truncate text-sm font-bold text-ink">
                  {user.username}
                </span>
              </Link>
              <div className="flex shrink-0 items-center gap-1.5">
                <ThemeToggle />
                <button
                  type="button"
                  onClick={() => {
                    onNavigate?.();
                    void logout();
                  }}
                  aria-label="Log out"
                  title="Log out"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:text-primary"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-2 border-t border-line pt-3">
            <div className="flex gap-2">
              <Button
                href="/login"
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={onNavigate}
              >
                Log in
              </Button>
              <Button
                href="/register"
                variant="primary"
                size="sm"
                className="flex-1"
                onClick={onNavigate}
              >
                Sign up
              </Button>
            </div>
            <div className="flex justify-end">
              <ThemeToggle />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const badges = useSocialBadges(Boolean(user));
  const totalAlerts =
    badges.friendRequests + badges.unreadMessages + badges.unreadNotifications;
  // The drawer is tied to the path it was opened on, so navigating closes it.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (next: boolean) => setOpenAt(next ? pathname : null);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 overflow-y-auto border-r border-line bg-surface lg:block">
        <SidebarContent badges={badges} />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-surface/95 px-4 py-2.5 backdrop-blur lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <BrandLogo compact />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
          {totalAlerts > 0 ? (
            <span
              className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-surface"
              aria-label="Unread alerts"
            />
          ) : null}
        </button>
      </header>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink/40"
          />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] overflow-y-auto bg-surface shadow-xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <SidebarContent
              badges={badges}
              onNavigate={() => setOpen(false)}
            />
          </aside>
        </div>
      ) : null}
    </>
  );
}
