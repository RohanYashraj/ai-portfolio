"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";
import { cx } from "@/lib/utils";
import type { LinkItem } from "@/sanity/lib/types";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Floating "island" header: a frosted pill detached from the viewport edges.
// On phones the links live in a dropdown sheet that overlays the page (it never
// pushes content down), dims and locks the page behind it, and closes on
// Escape, a tap outside, a route change, or widening past the md breakpoint.
export function SiteHeader({
  siteTitle,
  navLinks,
}: {
  siteTitle: string;
  navLinks: LinkItem[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  // Close the mobile menu whenever the route changes.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);

  // While open: lock page scroll, move focus into the menu, keep Tab inside the
  // header, close on Escape, and close if the viewport grows to desktop width.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    // Hide the dimmed page from keyboard and screen readers while the sheet
    // is open; only the header (and its menu) stays reachable.
    const background = Array.from(
      document.querySelectorAll<HTMLElement>("body > *:not(script), #main, footer"),
    ).filter((el) => !el.contains(shellRef.current) && !shellRef.current?.contains(el));
    background.forEach((el) => el.setAttribute("inert", ""));

    const firstLink = shellRef.current?.querySelector<HTMLElement>("#mobile-nav a");
    firstLink?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close(true);
        return;
      }
      if (e.key !== "Tab" || !shellRef.current) return;
      const items = Array.from(
        shellRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((el) => el.offsetParent !== null);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    const desktop = window.matchMedia("(min-width: 48rem)");
    const onWiden = (e: MediaQueryListEvent) => e.matches && close();

    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onWiden);
    return () => {
      root.style.overflow = prevOverflow;
      background.forEach((el) => el.removeAttribute("inert"));
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onWiden);
    };
  }, [open, close]);

  const isActive = (url: string) =>
    url === "/" ? pathname === "/" : pathname.startsWith(url);

  // Wordmark: the name without the honorific. Phones get the short form so the
  // pill never crowds the two icon buttons.
  const fullName = siteTitle.replace(/^Dr\.?\s+/i, "");
  const firstName = fullName.split(" ")[0];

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

      {/* Dimmed backdrop behind the open mobile menu. Lives outside the frosted
          pill: backdrop-filter would otherwise trap this fixed layer inside it. */}
      {open && (
        <div
          aria-hidden
          onClick={() => close(true)}
          className="menu-backdrop fixed inset-0 bg-ink/25 backdrop-blur-[2px] md:hidden"
        />
      )}

      <div ref={shellRef} className="relative mx-auto max-w-6xl">
        <div className="rounded-[1.75rem] border border-line bg-surface/80 shadow-[var(--shadow-float)] backdrop-blur-xl backdrop-saturate-150">
          <div className="flex h-14 items-center justify-between gap-3 pl-5 pr-2 sm:pl-6">
            <Link
              href="/"
              className="min-w-0 truncate font-display text-[1.05rem] font-semibold tracking-tight text-ink"
            >
              <span className="sm:hidden">{firstName}</span>
              <span className="hidden sm:inline md:hidden lg:inline">{fullName}</span>
              <span className="hidden md:inline lg:hidden">{firstName}</span>
            </Link>

            <div className="flex shrink-0 items-center gap-1">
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
                        active ? "bg-surface-2 text-ink" : "text-muted hover:text-ink",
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
                ref={toggleRef}
                type="button"
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                aria-controls="mobile-nav"
                onClick={() => setOpen((v) => !v)}
                className={cx(
                  "grid h-11 w-11 place-items-center rounded-full text-ink transition-colors hover:bg-surface-2 md:hidden",
                  open && "bg-surface-2",
                )}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d={open ? "M6 6l12 12" : "M4 8h16"}
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d={open ? "M18 6 6 18" : "M4 16h16"}
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu sheet: overlays the page instead of growing the header. */}
        {open && (
          <nav
            id="mobile-nav"
            aria-label="Mobile"
            className="menu-sheet absolute inset-x-0 top-full mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-[1.5rem] border border-line bg-surface p-2 shadow-[var(--shadow-float)] md:hidden"
          >
            <ul>
              {[{ label: "Home", url: "/" }, ...navLinks.filter((l) => l.url !== "/")].map((link) => {
                const active = isActive(link.url);
                return (
                  <li key={link.url}>
                    <Link
                      href={link.url}
                      aria-current={active ? "page" : undefined}
                      onClick={() => close()}
                      className={cx(
                        "flex min-h-12 items-center justify-between rounded-2xl px-4 text-[1.05rem] font-medium transition-colors",
                        active
                          ? "bg-indigo-soft text-indigo-ink"
                          : "text-ink hover:bg-surface-2",
                      )}
                    >
                      {link.label}
                      {active && (
                        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-indigo" />
                      )}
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
