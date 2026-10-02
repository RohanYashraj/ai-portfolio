"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";
import { cx } from "@/lib/utils";
import type { LinkItem } from "@/sanity/lib/types";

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

  // Wordmark: the name without the honorific, so it reads as a signature.
  const mark = siteTitle.replace(/^Dr\.?\s+/i, "");

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-xl">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="font-display text-[1.05rem] font-semibold tracking-tight text-ink"
        >
          {mark}
        </Link>

        <div className="flex items-center gap-1">
          <nav className="hidden items-center md:flex" aria-label="Primary">
            {navLinks.map((link) => {
              const active = isActive(link.url);
              return (
                <Link
                  key={link.url}
                  href={link.url}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "relative px-3.5 py-2 text-sm font-medium transition-colors",
                    active ? "text-ink" : "text-muted hover:text-ink",
                  )}
                >
                  {link.label}
                  {active && (
                    <span
                      aria-hidden
                      className="absolute inset-x-3.5 -bottom-[13px] h-0.5 rounded-full bg-indigo"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <span aria-hidden className="mx-2 hidden h-5 w-px bg-line md:block" />
          <ThemeToggle />

          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
            className="ml-1 grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-surface-2 md:hidden"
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
          className="border-t border-line bg-bg px-5 pb-5 pt-2 md:hidden"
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
                      "flex items-center justify-between py-4 text-lg font-medium",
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
    </header>
  );
}
