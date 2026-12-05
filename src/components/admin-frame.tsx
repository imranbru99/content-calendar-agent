import Link from "next/link";
import { logoutAction } from "@/server/auth-actions";
import { labelOf } from "@/lib/constants";
import type { SessionUser } from "@/lib/types";
import { PrimaryNav, type NavLink } from "@/components/primary-nav";
import { SubmitButton } from "@/components/submit-button";
import { ThemeToggle } from "@/components/theme-toggle";

const links: NavLink[] = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/posts", label: "Posts" },
  { href: "/admin/channels", label: "Channels" },
  { href: "/admin/topics", label: "Topics" },
  { href: "/admin/jobs", label: "Jobs" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/roles", label: "Roles" },
  { href: "/admin/notifications", label: "Alerts" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/audit", label: "Audit" },
  { href: "/admin/blog", label: "Journal" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminFrame({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[230px_1fr]">
      <aside className="border-b border-line bg-elev md:max-h-screen md:overflow-y-auto md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-2 px-4 py-4">
          <Link href="/admin" className="font-display text-xl text-ink">
            Desk
          </Link>
          <ThemeToggle />
        </div>
        <PrimaryNav links={links} orientation="column" label="Desk" />
        <div className="px-4 py-5 text-sm">
          <p className="font-semibold">{user.name}</p>
          <p className="text-muted">{labelOf(user.role)}</p>
          <form action={logoutAction} className="mt-3">
            <SubmitButton label="Sign out" pendingLabel="Signing out…" variant="ghost" />
          </form>
          <Link href="/calendar" className="mt-3 inline-block text-sm text-brand">
            Calendar
          </Link>
        </div>
      </aside>
      <main id="main" className="px-4 py-6 md:px-8">
        {children}
      </main>
    </div>
  );
}
