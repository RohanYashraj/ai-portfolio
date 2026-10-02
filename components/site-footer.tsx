import Link from "next/link";
import { BackToTop } from "./back-to-top";
import { SocialLinks } from "./social-links";
import type { SiteSettings } from "@/sanity/lib/types";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <p className="font-display text-lg font-semibold tracking-tight text-ink">
            {settings.siteTitle}
          </p>
          {settings.footerNote && (
            <p className="mt-2 text-sm text-muted">{settings.footerNote}</p>
          )}
        </div>

        <nav aria-label="Footer">
          <p className="label mb-3">Pages</p>
          <ul className="space-y-2 text-sm">
            {[{ label: "Home", url: "/" }, ...settings.navLinks].map((link) => (
              <li key={link.url}>
                <Link href={link.url} className="text-ink transition-colors hover:text-indigo">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="label mb-3">Connect</p>
          <SocialLinks links={settings.socialLinks} variant="labels" />
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 text-sm text-muted sm:px-8">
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
