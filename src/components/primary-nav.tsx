"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export type NavLink = { href: string; label: string; exact?: boolean };

function isActive(pathname: string, link: NavLink) {
  if (link.exact) return pathname === link.href;
  return pathname === link.href || pathname.startsWith(`${link.href}/`);
}

export function PrimaryNav({
  links,
  orientation = "row",
  label = "Primary",
}: {
  links: NavLink[];
  orientation?: "row" | "column";
  label?: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const items = links.map((link) => {
    const active = isActive(pathname, link);
    const className =
      orientation === "column"
        ? `rounded-lg px-3 py-2 text-sm ${active ? "bg-soft font-semibold text-ink" : "text-muted hover:bg-soft hover:text-ink"}`
        : `text-sm ${active ? "font-semibold text-ink" : "text-muted hover:text-ink"}`;
    return (
      <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined} className={className}>
        {link.label}
      </Link>
    );
  });

  if (orientation === "column") {
    return (
      <nav className="grid gap-1 px-3" aria-label={label}>
        {items}
      </nav>
    );
  }

  return (
    <>
      <nav className="hidden items-center gap-4 md:flex" aria-label={label}>
        {items}
      </nav>
      <div className="md:hidden">
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-full border border-line px-3 text-sm font-semibold"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          Menu
        </button>
        {open ? (
          <nav id="mobile-menu" aria-label="Mobile" className="absolute left-0 right-0 top-full z-20 grid gap-2 border-b border-line bg-elev p-4">
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={isActive(pathname, link) ? "page" : undefined} className="min-h-11 py-2 text-base">
                {link.label}
              </Link>
            ))}
          </nav>
        ) : null}
      </div>
    </>
  );
}
