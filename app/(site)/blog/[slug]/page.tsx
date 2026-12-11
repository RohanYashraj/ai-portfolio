import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { RichText } from "@/components/portable-text";
import { SmartImage } from "@/components/smart-image";
import { JsonLd } from "@/components/json-ld";
import { getPost, getPostSlugs } from "@/sanity/lib/queries";
import { readingTime } from "@/lib/reading-time";
import { formatFullDate } from "@/lib/utils";
import { siteName } from "@/lib/site";
import { blogPostingLd, breadcrumbLd } from "@/lib/seo";
import { resolveImageUrl } from "@/sanity/lib/image";

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Not found" };
  const cover = resolveImageUrl(post.coverImage, { width: 1200, height: 630 });
  return {
    title: post.seo?.metaTitle ?? post.title,
    description: post.seo?.metaDescription ?? post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
    authors: [{ name: siteName }],
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      url: `/blog/${slug}`,
      publishedTime: post.publishedAt,
      authors: [siteName],
      ...(post.tags?.length ? { tags: post.tags } : {}),
      ...(cover ? { images: [{ url: cover }] } : {}),
    },
    twitter: {
      title: post.title,
      description: post.excerpt,
      ...(cover ? { images: [cover] } : {}),
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const minutes = readingTime(post.body);

  return (
    <article className="mx-auto max-w-3xl px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
      <JsonLd data={blogPostingLd(post)} />
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />

      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-indigo"
      >
        ← All posts
      </Link>

      <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-muted">
        <time className="tnum" dateTime={post.publishedAt}>
          {formatFullDate(post.publishedAt)}
        </time>
        <span aria-hidden>·</span>
        <span className="tnum">{minutes} min read</span>
      </div>

      <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
        {post.title}
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">{post.excerpt}</p>

      {post.coverImage && (
        <div className="relative mt-8 aspect-[3/2] overflow-hidden rounded-2xl border border-line bg-surface-2">
          <SmartImage
            image={post.coverImage}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
        </div>
      )}

      <div className="mt-10">
        <RichText value={post.body} />
      </div>

      {post.tags && post.tags.length > 0 && (
        <ul className="mt-10 flex flex-wrap gap-2 border-t border-line pt-6">
          {post.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full bg-surface-2 px-3 py-1 text-xs text-muted"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}

      {post.relatedPosts && post.relatedPosts.length > 0 && (
        <div className="mt-12 border-t border-line pt-8">
          <h2 className="label mb-4">Related</h2>
          <ul className="space-y-4">
            {post.relatedPosts.map((rp) => (
              <li key={rp.slug}>
                <Link
                  href={`/blog/${rp.slug}`}
                  className="group block"
                >
                  <h3 className="font-display text-lg font-semibold text-ink transition-colors group-hover:text-indigo">
                    {rp.title}
                  </h3>
                  <p className="text-sm text-muted">{rp.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
