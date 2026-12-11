import { ViewTransition } from "react";
import Link from "next/link";
import { TrackedLink } from "@/components/tracked-link";
import { CountUp } from "@/components/count-up";
import { PortraitRing } from "@/components/portrait-ring";
import { SocialLinks } from "@/components/social-links";
import { SmartImage } from "@/components/smart-image";
import { RichText } from "@/components/portable-text";
import { Reveal } from "@/components/reveal";
import { HeroReveal } from "@/components/hero-reveal";
import { JsonLd } from "@/components/json-ld";
import { imageAlt } from "@/sanity/lib/image";
import { categoryLabel, cx, formatMonthYear } from "@/lib/utils";
import {
  getAuthor,
  getFeaturedHighlights,
  getPosts,
  getSiteSettings,
  getStats,
} from "@/sanity/lib/queries";
import { personId } from "@/lib/seo";
import type { Highlight } from "@/sanity/lib/types";

function Arrow({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SectionHead({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-10 flex items-end justify-between gap-6">
      <h2 className="section-heading text-4xl sm:text-5xl">{title}</h2>
      {href && (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-indigo transition-colors hover:text-indigo-ink"
        >
          {linkLabel}
          <Arrow size={14} />
        </Link>
      )}
    </div>
  );
}

// Image-led highlight tile. `lead` is the larger first tile in the grid.
function HighlightTile({ highlight, lead }: { highlight: Highlight; lead?: boolean }) {
  return (
    <TrackedLink
      href={`/highlights/${highlight.slug}`}
      eventName="highlight_opened"
      eventProperties={{ highlight_category: highlight.category, placement: "homepage" }}
      className="card card-link group flex h-full flex-col overflow-hidden"
    >
      <ViewTransition name={`highlight-${highlight.slug}`} share="morph">
        <div
          className={cx(
            "relative overflow-hidden border-b border-line bg-surface-2",
            lead ? "aspect-[16/10] lg:aspect-auto lg:flex-1" : "aspect-[16/9]",
          )}
        >
          <SmartImage
            image={highlight.coverImage}
            fill
            sizes={lead ? "(max-width: 1024px) 100vw, 640px" : "(max-width: 1024px) 100vw, 440px"}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </div>
      </ViewTransition>
      <div className={cx("flex flex-col", lead ? "p-6 sm:p-7" : "p-5")}>
        <div className="flex items-center justify-between gap-3 text-sm text-muted">
          <span className="font-medium">{categoryLabel(highlight.category)}</span>
          <time className="tnum" dateTime={highlight.date}>
            {formatMonthYear(highlight.date)}
          </time>
        </div>
        <h3
          className={cx(
            "mt-2 font-display font-semibold leading-snug tracking-tight text-ink transition-colors group-hover:text-indigo",
            lead ? "text-2xl" : "text-lg",
          )}
        >
          {highlight.title}
        </h3>
        {lead && (
          <p className="mt-2 max-w-xl text-[0.95rem] leading-relaxed text-muted">
            {highlight.summary}
          </p>
        )}
      </div>
    </TrackedLink>
  );
}

export default async function HomePage() {
  const [settings, author, stats, highlights, posts] = await Promise.all([
    getSiteSettings(),
    getAuthor(),
    getStats(),
    getFeaturedHighlights(3),
    getPosts(),
  ]);

  const portrait = settings.profileImage ?? author.photo;
  const greeting = settings.heroGreeting || "Hello, I'm";
  const [leadHighlight, ...restHighlights] = highlights;
  const latestPosts = posts.slice(0, 3);

  // The home page IS the profile page; its main entity is the sitewide Person
  // node (emitted once in the site layout), referenced here by @id.
  const profilePageLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: `${author.name}, Actuary, Researcher, Educator`,
    mainEntity: { "@id": personId },
  };

  return (
    <>
      <JsonLd data={profilePageLd} />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="mx-auto flex w-full max-w-6xl flex-col justify-center px-5 py-14 sm:px-8 sm:py-20 lg:min-h-[calc(100dvh-4.25rem-9rem)] lg:py-12">
        <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <HeroReveal>
            <p className="text-lg font-medium text-muted">{greeting}</p>
            <h1 className="mt-2 font-display text-5xl font-semibold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl xl:text-7xl">
              {author.name}
            </h1>
            {(author.credentials || author.roleTitle) && (
              <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.95rem] text-muted">
                {author.credentials && (
                  <span className="font-semibold text-ink">{author.credentials}</span>
                )}
                {author.credentials && author.roleTitle && (
                  <span aria-hidden className="h-4 w-px bg-line" />
                )}
                {author.roleTitle && <span>{author.roleTitle}</span>}
              </p>
            )}
            <p className="mt-6 max-w-xl text-xl leading-relaxed text-muted">
              {settings.heroStatement}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <TrackedLink
                href="/contact"
                eventName="primary_cta_clicked"
                eventProperties={{ placement: "homepage_hero" }}
                className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                {settings.primaryCtaLabel}
                <Arrow />
              </TrackedLink>
              <TrackedLink
                href="/resume"
                eventName="resume_cta_clicked"
                eventProperties={{ placement: "homepage_hero" }}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink/30"
              >
                {settings.secondaryCtaLabel}
              </TrackedLink>
              {settings.socialLinks?.length > 0 && (
                <>
                  <span aria-hidden className="mx-2 hidden h-6 w-px bg-line sm:block" />
                  <SocialLinks links={settings.socialLinks} />
                </>
              )}
            </div>
          </HeroReveal>

          <div className="flex w-full justify-center lg:justify-end">
            <PortraitRing image={portrait} alt={imageAlt(portrait, author.name)} />
          </div>
        </div>
      </section>

      {/* ── Stats strip ──────────────────────────────────────────────────── */}
      {stats.length > 0 && (
        <section aria-label="At a glance" className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          {/* Bento tiles: one card per figure, the first tinted as the lead. */}
          <dl className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {stats.map((stat, i) => (
              <div
                key={stat._id}
                className={cx(
                  "flex flex-col-reverse justify-end gap-2 rounded-[var(--radius)] border p-5 sm:p-6",
                  i === 0
                    ? "border-transparent bg-indigo-soft"
                    : "border-line bg-surface shadow-[var(--shadow-card)]",
                )}
              >
                <dt className={cx("text-sm leading-snug", i === 0 ? "text-indigo-ink" : "text-muted")}>
                  {stat.label}
                </dt>
                <dd className="font-display text-4xl font-semibold leading-none tracking-tight text-ink sm:text-5xl">
                  <CountUp value={stat.value} suffix={stat.suffix} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* ── About ────────────────────────────────────────────────────────── */}
      {author.bio && author.bio.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-8 md:grid-cols-[1fr_2fr] md:gap-16">
            <h2 className="section-heading text-4xl sm:text-5xl">About</h2>
            <Reveal>
              <div className="[&_.prose]:max-w-none [&_.prose]:text-lg [&_.prose]:leading-relaxed [&_.prose>p:first-child]:text-xl [&_.prose>p:first-child]:text-ink [&_.prose>p:not(:first-child)]:text-muted">
                <RichText value={author.bio} />
              </div>
              <Link
                href="/resume"
                className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-indigo transition-colors hover:text-indigo-ink"
              >
                Experience, education, and publications
                <Arrow size={14} />
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      {/* ── Highlights ───────────────────────────────────────────────────── */}
      {leadHighlight && (
        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
            <SectionHead title="Highlights" href="/highlights" linkLabel="All highlights" />
            <Reveal>
              <div
                className={cx(
                  "grid gap-5",
                  restHighlights.length > 0 && "lg:grid-cols-[1.35fr_1fr]",
                )}
              >
                <HighlightTile highlight={leadHighlight} lead />
                {restHighlights.length > 0 && (
                  <div className="grid gap-5">
                    {restHighlights.map((h) => (
                      <HighlightTile key={h._id} highlight={h} />
                    ))}
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* ── Writing ──────────────────────────────────────────────────────── */}
      {latestPosts.length > 0 && (
        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
            <SectionHead title="Writing" href="/blog" linkLabel="All posts" />
            <Reveal>
              <ul className="divide-y divide-line border-y border-line">
                {latestPosts.map((post) => (
                  <li key={post._id}>
                    <TrackedLink
                      href={`/blog/${post.slug}`}
                      eventName="blog_post_opened"
                      eventProperties={{ placement: "homepage" }}
                      className="group grid gap-2 py-7 md:grid-cols-[10rem_1fr_auto] md:items-baseline md:gap-8"
                    >
                      <time className="tnum text-sm text-muted" dateTime={post.publishedAt}>
                        {formatMonthYear(post.publishedAt)}
                      </time>
                      <span>
                        <span className="block font-display text-xl font-semibold tracking-tight text-ink transition-colors group-hover:text-indigo">
                          {post.title}
                        </span>
                        <span className="mt-1.5 block max-w-2xl text-[0.95rem] leading-relaxed text-muted">
                          {post.excerpt}
                        </span>
                      </span>
                      <span className="hidden text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-indigo md:block">
                        <Arrow size={16} />
                      </span>
                    </TrackedLink>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>
      )}

      {/* ── Closing contact band ─────────────────────────────────────────── */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-end">
            <div>
              <h2 className="section-heading text-4xl sm:text-5xl">Work together</h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
                Open to actuarial consulting, AI projects, speaking, workshops, and
                research collaborations.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 md:justify-end">
              <TrackedLink
                href="/contact"
                eventName="primary_cta_clicked"
                eventProperties={{ placement: "homepage_closing" }}
                className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                {settings.primaryCtaLabel}
                <Arrow />
              </TrackedLink>
              {author.email && (
                <a
                  href={`mailto:${author.email}`}
                  className="text-sm font-medium text-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-ink/40"
                >
                  {author.email}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
