"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";
import { cx } from "@/lib/utils";
import type { LinkItem } from "@/sanity/lib/types";

// Floating "island" header: a frosted pill detached from the viewport edges.
// Flat (hairline border + soft shadow), no glow or gradient.
export function SiteHeader({
  siteTitle,
  navLinks,
}: {
  siteTitle: string;
  navLinks: LinkItem[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu whenever the route changes.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (url: string) =>
    url === "/" ? pathname === "/" : pathname.startsWith(url);

  // Wordmark: first name only, without the honorific.
  const mark = siteTitle.replace(/^Dr\.?\s+/i, "").split(" ")[0];

  return (
    <header
      className="sticky top-0 z-40 px-3 pt-3 sm:px-5"
      // Keep the header still while page content crossfades.
      style={{ viewTransitionName: "site-header" }}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-6 focus:top-5 focus:z-50 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>
      <div className="mx-auto max-w-6xl rounded-[1.75rem] border border-line bg-surface/75 shadow-[var(--shadow-float)] backdrop-blur-xl backdrop-saturate-150">
        <div className="flex h-14 items-center justify-between pl-5 pr-2 sm:pl-6">
          <Link
            href="/"
            className="font-display text-[1.05rem] font-semibold tracking-tight text-ink"
          >
            {mark}
          </Link>

          <div className="flex items-center gap-1">
            <nav className="hidden items-center gap-0.5 md:flex" aria-label="Primary">
              {navLinks.map((link) => {
                const active = isActive(link.url);
                return (
                  <Link
                    key={link.url}
                    href={link.url}
                    aria-current={active ? "page" : undefined}
                    className={cx(
                      "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-surface-2 text-ink"
                        : "text-muted hover:text-ink",
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <span aria-hidden className="mx-1.5 hidden h-5 w-px bg-line md:block" />
            <ThemeToggle />

            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
              className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-surface-2 md:hidden"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                {open ? (
                  <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                ) : (
                  <path d="M4 8h16M4 16h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {open && (
          <nav
            id="mobile-nav"
            className="border-t border-line px-5 pb-3 pt-1 md:hidden"
            aria-label="Mobile"
          >
            <ul className="divide-y divide-line">
              {[{ label: "Home", url: "/" }, ...navLinks].map((link) => {
                const active = isActive(link.url);
                return (
                  <li key={link.url}>
                    <Link
                      href={link.url}
                      aria-current={active ? "page" : undefined}
                      className={cx(
                        "flex items-center justify-between py-3.5 text-base font-medium",
                        active ? "text-ink" : "text-muted",
                      )}
                    >
                      {link.label}
                      {active && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-indigo" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
