import type { Metadata } from "next";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { RichText } from "@/components/portable-text";
import { SmartImage } from "@/components/smart-image";
import { JsonLd } from "@/components/json-ld";
import { getHighlight, getHighlightSlugs } from "@/sanity/lib/queries";
import { categoryLabel, formatFullDate } from "@/lib/utils";
import { breadcrumbLd, highlightLd } from "@/lib/seo";
import { resolveImageUrl } from "@/sanity/lib/image";

export async function generateStaticParams() {
  const slugs = await getHighlightSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const highlight = await getHighlight(slug);
  if (!highlight) return { title: "Not found" };
  const cover = resolveImageUrl(highlight.coverImage, { width: 1200, height: 630 });
  return {
    title: highlight.seo?.metaTitle ?? highlight.title,
    description: highlight.seo?.metaDescription ?? highlight.summary,
    alternates: { canonical: `/highlights/${slug}` },
    openGraph: {
      title: highlight.title,
      description: highlight.summary,
      type: "article",
      url: `/highlights/${slug}`,
      publishedTime: highlight.date,
      ...(cover ? { images: [{ url: cover }] } : {}),
    },
    twitter: {
      title: highlight.title,
      description: highlight.summary,
      ...(cover ? { images: [cover] } : {}),
    },
  };
}

export default async function HighlightPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const highlight = await getHighlight(slug);
  if (!highlight) notFound();

  return (
    <article className="mx-auto max-w-3xl px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
      <JsonLd data={highlightLd(highlight)} />
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Highlights", path: "/highlights" },
          { name: highlight.title, path: `/highlights/${highlight.slug}` },
        ])}
      />

      <Link
        href="/highlights"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-indigo"
      >
        ← All highlights
      </Link>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center rounded-full border border-line px-2.5 py-1 text-xs text-muted">
          {categoryLabel(highlight.category)}
        </span>
        <time className="tnum text-sm text-muted" dateTime={highlight.date}>
          {formatFullDate(highlight.date)}
        </time>
      </div>

      <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
        {highlight.title}
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">{highlight.summary}</p>

      {highlight.coverImage && (
        <ViewTransition name={`highlight-${highlight.slug}`} share="morph">
          <div className="relative mt-8 aspect-[3/2] overflow-hidden rounded-2xl border border-line bg-surface-2">
            <SmartImage
              image={highlight.coverImage}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
        </ViewTransition>
      )}

      <div className="mt-10">
        <RichText value={highlight.body} />
      </div>

      {highlight.gallery && highlight.gallery.length > 0 && (
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {highlight.gallery.map((img, i) => (
            <div
              key={i}
              className="relative aspect-[3/2] overflow-hidden rounded-2xl border border-line bg-surface-2"
            >
              <SmartImage
                image={img}
                fill
                sizes="(max-width: 768px) 100vw, 360px"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {highlight.links && highlight.links.length > 0 && (
        <div className="mt-10 border-t border-line pt-6">
          <h2 className="label mb-3">Links</h2>
          <ul className="space-y-2">
            {highlight.links.map((link) => (
              <li key={link.url}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo underline decoration-line underline-offset-4 hover:decoration-indigo"
                >
                  {link.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
