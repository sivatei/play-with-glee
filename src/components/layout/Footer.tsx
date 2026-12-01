import Link from "next/link";
import { Gamepad2 } from "lucide-react";
import { BRAND } from "@/lib/platform-data";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-surface/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-md space-y-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-white">
              <Gamepad2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-base font-extrabold text-ink">
              {BRAND.name}
            </span>
          </div>
          <p className="text-sm text-muted">{BRAND.tagline}</p>
          <p className="text-xs text-muted">
            Milestone 1 Foundation · Built incrementally for casual and
            competitive browser play.
          </p>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted">
          <Link href="/games" className="hover:text-primary">
            Game Library
          </Link>
          <Link href="/rooms" className="hover:text-primary">
            Private Rooms
          </Link>
          <Link href="/matchmaking" className="hover:text-primary">
            Matchmaking
          </Link>
          <Link href="/leaderboards" className="hover:text-primary">
            Leaderboards
          </Link>
          <Link href="/profile" className="hover:text-primary">
            Profile
          </Link>
          <Link href="/settings" className="hover:text-primary">
            Settings
          </Link>
        </div>
      </div>
    </footer>
  );
}
