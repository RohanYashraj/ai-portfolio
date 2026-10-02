export function PageHeader({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  /** Optional actions (e.g. a download button) aligned to the header's end. */
  children?: React.ReactNode;
}) {
  return (
    <div className="border-b border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 pb-12 pt-14 sm:px-8 sm:pb-16 sm:pt-20 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="section-heading text-5xl sm:text-6xl">{title}</h1>
          {intro && (
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
              {intro}
            </p>
          )}
        </div>
        {children && <div className="shrink-0">{children}</div>}
      </div>
    </div>
  );
}
