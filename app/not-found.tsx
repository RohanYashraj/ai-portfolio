import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-24">
      <div className="text-center">
        <p className="section-heading text-8xl">404</p>
        <h1 className="mt-4 font-display text-2xl font-semibold text-ink">Page not found</h1>
        <p className="mt-2 text-sm text-muted">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center btn-primary rounded-full px-6 py-3 text-sm font-semibold"
        >
          Back home
        </Link>
      </div>
    </main>
  );
}
