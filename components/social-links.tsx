"use client";

import posthog from "posthog-js";
import type { SocialLink } from "@/sanity/lib/types";

const LABELS: Record<SocialLink["platform"], string> = {
  linkedin: "LinkedIn",
  github: "GitHub",
  email: "Email",
  scholar: "Google Scholar",
  sssia: "SSSIA",
  other: "Link",
};

function Icon({ platform }: { platform: SocialLink["platform"] }) {
  const common = { width: 18, height: 18, fill: "none", "aria-hidden": true } as const;
  switch (platform) {
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path
            d="M4.98 3.5A2.5 2.5 0 1 1 5 8.5a2.5 2.5 0 0 1-.02-5ZM3 9h4v12H3V9Zm6 0h3.8v1.7h.05c.53-.95 1.83-1.95 3.76-1.95C20.2 8.75 21 11 21 14v7h-4v-6.2c0-1.48-.03-3.4-2.07-3.4-2.07 0-2.39 1.62-2.39 3.29V21H9V9Z"
            fill="currentColor"
          />
        </svg>
      );
    case "github":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path
            d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49v-1.7c-2.78.62-3.37-1.37-3.37-1.37-.46-1.18-1.11-1.5-1.11-1.5-.9-.63.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.3 9.3 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9v2.82c0 .27.18.6.69.49A10.02 10.02 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z"
            fill="currentColor"
          />
        </svg>
      );
    case "email":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path
            d="M3 6.5h18v11H3v-11Zm1.6 1L12 12.6l7.4-5.1"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "scholar":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path
            d="M12 3 1.5 8.5 12 14l8.5-4.45V15M6 11.5V16c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "sssia":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
          <path d="M3 12h18M12 3c2.5 2.5 3.8 5.7 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.7-3.8-9S9.5 5.5 12 3Z" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path
            d="M9 15l6-6M8.5 7.5 10 6a3.5 3.5 0 0 1 5 5l-1.5 1.5M15.5 16.5 14 18a3.5 3.5 0 0 1-5-5l1.5-1.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

export function SocialLinks({
  links,
  variant = "icons",
  className = "",
}: {
  links: SocialLink[];
  variant?: "icons" | "labels";
  className?: string;
}) {
  if (!links?.length) return null;

  if (variant === "labels") {
    return (
      <ul className={`space-y-2 text-sm ${className}`}>
        {links.map((s) => (
          <li key={s.platform + s.url}>
            <a
              href={s.url}
              target={s.platform === "email" ? undefined : "_blank"}
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2.5 text-ink transition-colors hover:text-indigo"
              onClick={() => posthog.capture("social_link_clicked", { platform: s.platform, variant: "labels" })}
            >
              <span className="text-muted transition-colors group-hover:text-indigo">
                <Icon platform={s.platform} />
              </span>
              {LABELS[s.platform]}
            </a>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className={`flex items-center gap-1 ${className}`}>
      {links.map((s) => (
        <li key={s.platform + s.url}>
          <a
            href={s.url}
            target={s.platform === "email" ? undefined : "_blank"}
            rel="noopener noreferrer"
            aria-label={LABELS[s.platform]}
            className="grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink"
            onClick={() => posthog.capture("social_link_clicked", { platform: s.platform, variant: "icons" })}
          >
            <Icon platform={s.platform} />
          </a>
        </li>
      ))}
    </ul>
  );
}
