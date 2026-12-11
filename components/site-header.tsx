"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";
import { SocialLinks } from "./social-links";
import { cx } from "@/lib/utils";
import type { LinkItem, SocialLink } from "@/sanity/lib/types";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// Floating "island" header, patterned on recent award-winning portfolios:
// - desktop: a frosted pill with a gliding active indicator and a contact CTA;
// - it tucks away while you read down the page and returns on any scroll up;
// - phones: a full-screen menu with large links and social profiles.
// The phone menu locks the page, keeps focus inside, and closes on Escape,
// a link tap, a route change, or widening past the md breakpoint.
export function SiteHeader({
  siteTitle,
  navLinks,
  socialLinks,
}: {
  siteTitle: string;
  navLinks: LinkItem[];
  socialLinks?: SocialLink[] | null;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const hiddenRef = useRef(false);
  useEffect(() => {
    hiddenRef.current = hidden;
  }, [hidden]);
  const [scrolled, setScrolled] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  // Close the menu and reveal the header whenever the route changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
    setHidden(false);
  }, [pathname]);

  // Hide on scroll down, show on scroll up. Movement is measured from the
  // last turning point, so slow scrolling still adds up, and the header stays
  // put near the top of the page or while focus is inside it.
  useEffect(() => {
    let anchor = window.scrollY;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      setScrolled(y > 8);
      const focusInside = shellRef.current?.contains(document.activeElement) ?? false;
      if (y < 96 || focusInside) {
        setHidden(false);
        anchor = y;
      } else if (y - anchor > 12) {
        setHidden(true);
        anchor = y;
      } else if (anchor - y > 12) {
        setHidden(false);
        anchor = y;
      } else if ((y > anchor && hiddenRef.current) || (y < anchor && !hiddenRef.current)) {
        // Still moving the same way as the last change: keep the baseline fresh.
        anchor = y;
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the phone menu is open: lock scroll, make the page inert, move focus
  // in, trap Tab inside the header, close on Escape or on widening to desktop.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";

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

  // Contact becomes the pill's call-to-action button on desktop; the other
  // pages sit in the centre group with the gliding indicator.
  // The contact page always lives at /contact, even if it is not in the nav.
  const contact = navLinks.find((l) => l.url === "/contact") ?? { label: "Contact", url: "/contact" };
  const centreLinks = navLinks.filter((l) => l.url !== "/" && l.url !== "/contact");
  const menuLinks = [{ label: "Home", url: "/" }, ...navLinks.filter((l) => l.url !== "/")];

  const fullName = siteTitle.replace(/^Dr\.?\s+/i, "");
  const firstName = fullName.split(" ")[0];
  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

  // Gliding indicator: follows the hovered link, rests on the current page.
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [hovered, setHovered] = useState<number | null>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const activeIndex = centreLinks.findIndex((l) => isActive(l.url));
  const target = hovered ?? (activeIndex >= 0 ? activeIndex : null);

  useIsoLayoutEffect(() => {
    const measure = () => {
      const el = target === null ? null : linkRefs.current[target];
      setPill(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [target, pathname]);

  const showIsland = open || !hidden;

  return (
    <header
      className="pointer-events-none sticky top-0 z-40 px-3 pt-3 sm:px-5"
      style={{ viewTransitionName: "site-header" }}
    >
      <a
        href="#main"
        className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:left-6 focus:top-5 focus:z-50 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>

      <div ref={shellRef} className="relative mx-auto max-w-6xl">
        <div
          data-hidden={showIsland ? "false" : "true"}
          onFocusCapture={() => setHidden(false)}
          className={cx(
            "header-island pointer-events-auto relative z-10 rounded-full border backdrop-blur-xl backdrop-saturate-150",
            open
              ? "border-transparent bg-transparent shadow-none backdrop-blur-none"
              : scrolled
                ? "border-line bg-surface/80 shadow-[var(--shadow-float)]"
                : "border-line/70 bg-surface/60 shadow-none",
          )}
        >
          <div className="flex h-14 items-center justify-between gap-3 pl-2 pr-2">
            <Link
              href="/"
              aria-label={`${fullName}, home`}
              className="group flex min-w-0 items-center gap-2.5 rounded-full pr-2"
            >
              <span
                aria-hidden
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink font-display text-[0.95rem] font-semibold tracking-tight text-bg transition-transform duration-300 group-hover:-rotate-6"
              >
                {initials}
              </span>
              <span className="min-w-0 truncate font-display text-[1.1rem] font-semibold tracking-tight text-ink">
                <span className="sm:hidden">{firstName}</span>
                <span className="hidden sm:inline md:hidden lg:inline">{fullName}</span>
                <span className="hidden md:inline lg:hidden">{firstName}</span>
              </span>
            </Link>

            <nav
              ref={navRef}
              aria-label="Primary"
              onMouseLeave={() => setHovered(null)}
              className="relative hidden items-center md:flex"
            >
              <span
                aria-hidden
                className="nav-indicator absolute left-0 top-1/2 h-9 rounded-full bg-surface-2"
                style={{
                  width: pill?.w ?? 0,
                  transform: `translate(${pill?.x ?? 0}px, -50%)`,
                  opacity: pill ? 1 : 0,
                }}
              />
              {centreLinks.map((link, i) => {
                const active = isActive(link.url);
                return (
                  <Link
                    key={link.url}
                    ref={(el) => {
                      linkRefs.current[i] = el;
                    }}
                    href={link.url}
                    aria-current={active ? "page" : undefined}
                    onMouseEnter={() => setHovered(i)}
                    onFocus={() => setHovered(i)}
                    onBlur={() => setHovered(null)}
                    className={cx(
                      "relative rounded-full px-4 py-2 text-sm font-medium transition-colors",
                      active || hovered === i ? "text-ink" : "text-muted",
                    )}
                  >
                    {link.label}
                    {active && (
                      <span
                        aria-hidden
                        className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-indigo"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-1">
              <ThemeToggle />
              {contact && (
                <Link
                  href={contact.url}
                  aria-current={isActive(contact.url) ? "page" : undefined}
                  className="btn-primary group ml-1 hidden h-10 items-center gap-2 rounded-full pl-4 pr-3 text-sm font-semibold md:inline-flex"
                >
                  Let&rsquo;s talk
                  <span
                    aria-hidden
                    className="grid h-6 w-6 place-items-center rounded-full bg-white/15 transition-transform duration-300 group-hover:translate-x-0.5"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                      <path d="M5 12h14m0 0-6-6m6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </Link>
              )}

              <button
                ref={toggleRef}
                type="button"
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                aria-controls="mobile-nav"
                onClick={() => setOpen((v) => !v)}
                className="grid h-11 w-11 place-items-center rounded-full bg-ink text-bg transition-transform active:scale-95 md:hidden"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d={open ? "M6 6l12 12" : "M4 9h16"}
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d={open ? "M18 6 6 18" : "M8 15h12"}
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Full-screen phone menu. It sits outside the frosted pill because a
            backdrop-filter or transform there would trap this fixed layer. */}
        {open && (
          <div className="menu-overlay pointer-events-auto fixed inset-0 bg-bg md:hidden">
            <nav
              id="mobile-nav"
              aria-label="Mobile"
              className="flex h-full flex-col overflow-y-auto overscroll-contain px-6 pb-8 pt-24"
            >
              <ol className="flex-1">
                {menuLinks.map((link, i) => {
                  const active = isActive(link.url);
                  return (
                    <li
                      key={link.url}
                      className="menu-item border-b border-line"
                      style={{ "--i": i } as React.CSSProperties}
                    >
                      <Link
                        href={link.url}
                        aria-current={active ? "page" : undefined}
                        onClick={() => close()}
                        className="group flex items-baseline gap-4 py-4"
                      >
                        <span aria-hidden className="tnum w-6 text-xs text-muted">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={cx(
                            "font-display text-[2.25rem] font-semibold leading-none tracking-[-0.03em] transition-colors",
                            active ? "text-indigo-ink" : "text-ink group-hover:text-indigo",
                          )}
                        >
                          {link.label}
                        </span>
                        {active && (
                          <span aria-hidden className="ml-auto h-2 w-2 self-center rounded-full bg-indigo" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ol>

              <div
                className="menu-item mt-10"
                style={{ "--i": menuLinks.length } as React.CSSProperties}
              >
                {socialLinks && socialLinks.length > 0 && <SocialLinks links={socialLinks} className="-ml-2.5" />}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
