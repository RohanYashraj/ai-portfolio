import { TrackedLink } from "./tracked-link";
import { formatMonthYear } from "@/lib/utils";
import type { Post } from "@/sanity/lib/types";

export function PostCard({ post }: { post: Post }) {
  return (
    <TrackedLink
      href={`/blog/${post.slug}`}
      eventName="blog_post_opened"
      eventProperties={{ has_tags: Boolean(post.tags?.length) }}
      className="group grid gap-2 border-b border-line py-9 md:grid-cols-[10rem_1fr_auto] md:items-baseline md:gap-8"
    >
      <time className="tnum text-sm text-muted" dateTime={post.publishedAt}>
        {formatMonthYear(post.publishedAt)}
      </time>
      <div>
        <h2 className="font-display text-2xl font-semibold leading-snug tracking-tight text-ink transition-colors group-hover:text-indigo">
          {post.title}
        </h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-muted">{post.excerpt}</p>
        {post.tags && post.tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs text-muted"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
        className="hidden text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-indigo md:block"
      >
        <path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </TrackedLink>
  );
}
