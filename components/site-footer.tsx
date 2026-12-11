import Link from "next/link";
import { BackToTop } from "./back-to-top";
import { SocialLinks } from "./social-links";
import { LocalTime } from "./local-time";
import { TrackedLink } from "./tracked-link";
import type { SiteSettings } from "@/sanity/lib/types";

// Editorial footer in the style of recent award-winning portfolios: a closing
// invitation, a tidy index of pages and profiles, live local time, and the
// name set large across the bottom as a signature.
export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const fullName = settings.siteTitle.replace(/^Dr\.?\s+/i, "");
  const email = settings.socialLinks.find((s) => s.platform === "email")?.url;
  const contact = settings.navLinks.find((l) => l.url === "/contact");
  const pages = [{ label: "Home", url: "/" }, ...settings.navLinks.filter((l) => l.url !== "/")];

  return (
    <footer className="mt-auto overflow-hidden border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 sm:pt-20">
        {/* Closing invitation (moved here from the home page so every page
            ends on it; keeps the same copy and click tracking) */}
        <div className="flex flex-col gap-8 border-b border-line pb-14 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="label mb-4 flex items-center gap-2">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-indigo" />
              Get in touch
            </p>
            <h2 className="section-heading text-[clamp(2.25rem,6vw,4rem)]">Work together</h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">
              Open to actuarial consulting, AI projects, speaking, workshops, and research
              collaborations.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            {contact && (
              <TrackedLink
                href={contact.url}
                eventName="primary_cta_clicked"
                eventProperties={{ placement: "footer" }}
                className="btn-primary group inline-flex items-center gap-2 rounded-full py-3 pl-6 pr-4 text-sm font-semibold"
              >
                {settings.primaryCtaLabel || contact.label}
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                >
                  <path d="M5 12h14m0 0-6-6m6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </TrackedLink>
            )}
            {email && (
              <a href={email} className="link-draw text-sm font-medium text-muted hover:text-ink">
                {email.replace(/^mailto:/i, "")}
              </a>
            )}
          </div>
        </div>

        {/* Index */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="font-display text-xl font-medium tracking-tight text-ink">
              {settings.siteTitle}
            </p>
            {settings.tagline && <p className="mt-2 text-sm text-muted">{settings.tagline}</p>}
          </div>

          <nav aria-label="Footer">
            <p className="label mb-4">Pages</p>
            <ul className="space-y-2.5 text-sm">
              {pages.map((link) => (
                <li key={link.url}>
                  <Link href={link.url} className="link-draw text-ink hover:text-indigo">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="label mb-4">Elsewhere</p>
            <SocialLinks links={settings.socialLinks} variant="labels" />
          </div>

          <div>
            <p className="label mb-4">Local time</p>
            <p className="text-sm text-ink">
              India · <LocalTime />
            </p>
            {settings.footerNote && <p className="mt-6 text-sm text-muted">{settings.footerNote}</p>}
          </div>
        </div>
      </div>

      {/* Signature wordmark (decorative; the name is already in the index above) */}
      <div aria-hidden className="mx-auto max-w-6xl select-none px-5 sm:px-8">
        <p className="footer-wordmark -mb-[0.12em] overflow-hidden">{fullName}</p>
      </div>

      <div className="relative border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 text-sm text-muted sm:px-8">
          <p className="tnum">
            © {year} {settings.siteTitle}
          </p>
          <div className="flex items-center gap-6">
            <Link href="/studio" className="transition-colors hover:text-ink">
              Studio
            </Link>
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  );
}
