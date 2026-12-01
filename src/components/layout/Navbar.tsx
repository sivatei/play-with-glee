"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  Gamepad2,
  Menu,
  MessageCircle,
  Settings,
  User,
  Users,
  X,
} from "lucide-react";
import { NAV_ITEMS } from "@/lib/navigation";
import { BRAND } from "@/lib/platform-data";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const PRIMARY_ITEMS = NAV_ITEMS.filter((item) => item.placement === "primary");

const UTILITY_LINKS = [
  { href: "/friends", label: "Friends", icon: Users },
  { href: "/messages", label: "Messages", icon: MessageCircle },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-full pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-white shadow-sm transition-transform group-hover:scale-105 group-hover:-rotate-3">
            <Gamepad2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg font-extrabold tracking-tight text-ink">
              {BRAND.name}
            </span>
            <span className="hidden text-[11px] font-medium text-muted sm:block">
              Play · Compete · Connect
            </span>
          </span>
        </Link>

        {/* Desktop primary links */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {PRIMARY_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-primary/12 text-primary"
                    : "text-muted hover:bg-surface-soft hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop utilities + theme toggle */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 md:flex">
            {UTILITY_LINKS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-label={item.label}
                  title={item.label}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                    active
                      ? "border-primary/40 bg-primary/12 text-primary"
                      : "border-transparent text-muted hover:border-line hover:bg-surface-soft hover:text-ink"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </Link>
              );
            })}
          </div>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-surface-soft lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-line bg-surface px-4 py-4 lg:hidden"
        >
          <div className="mx-auto grid max-w-6xl gap-1.5 sm:grid-cols-2">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-primary/12 text-primary"
                      : "text-ink hover:bg-surface-soft"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-[11px] font-medium text-muted">
                    {item.milestone}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
