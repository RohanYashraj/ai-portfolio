import { SocialLinks } from "./social-links";
import type { SiteSettings } from "@/sanity/lib/types";

// Quiet, professional footer: who this is, where to find him, and the year.
// Page links already live in the header, so they are not repeated here.
export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <p className="font-display text-base font-semibold tracking-tight text-ink">
            {settings.siteTitle}
          </p>
          {settings.tagline && <p className="mt-1 text-sm text-muted">{settings.tagline}</p>}
        </div>
        <SocialLinks links={settings.socialLinks} className="-ml-2.5 sm:ml-0 sm:-mr-2.5" />
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-8 sm:px-8">
        <p className="tnum text-sm text-muted">
          © {year} {settings.siteTitle}
        </p>
      </div>
    </footer>
  );
}
