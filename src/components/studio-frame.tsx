import Link from "next/link";
import { logoutAction } from "@/server/auth-actions";
import { labelOf } from "@/lib/constants";
import { isDeskRole } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import { PrimaryNav, type NavLink } from "@/components/primary-nav";
import { SubmitButton } from "@/components/submit-button";
import { ThemeToggle } from "@/components/theme-toggle";

const links: NavLink[] = [
  { href: "/dashboard", label: "Overview", exact: true },
  { href: "/calendar", label: "Calendar" },
  { href: "/planner", label: "Planner" },
  { href: "/posts", label: "Posts" },
  { href: "/topics", label: "Topics" },
  { href: "/channels", label: "Channels" },
  { href: "/notifications", label: "Alerts" },
  { href: "/profile", label: "Profile" },
  { href: "/settings", label: "Preferences" },
];

export function StudioFrame({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[230px_1fr]">
      <aside className="border-b border-line bg-elev md:max-h-screen md:overflow-y-auto md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-2 px-4 py-4">
          <Link href="/dashboard" className="font-display text-xl text-ink">
            Studio
          </Link>
          <ThemeToggle />
        </div>
        <PrimaryNav links={links} orientation="column" label="Studio" />
        <div className="px-4 py-5 text-sm">
          <p className="font-semibold">{user.name}</p>
          <p className="text-muted">{labelOf(user.role)}</p>
          <form action={logoutAction} className="mt-3">
            <SubmitButton label="Sign out" pendingLabel="Signing out…" variant="ghost" />
          </form>
          {isDeskRole(user.role) ? (
            <Link href="/admin" className="mt-3 inline-block text-sm text-brand">
              Desk
            </Link>
          ) : null}
          <Link href="/" className="mt-3 block text-sm text-brand">
            Public site
          </Link>
        </div>
      </aside>
      <main id="main" className="px-4 py-6 md:px-8">
        {children}
      </main>
    </div>
  );
}
