import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { SectionNav } from "@/components/section-nav";
import { getResume, getSiteSettings } from "@/sanity/lib/queries";
import type { Publication } from "@/sanity/lib/types";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Education, work experience, skills, certifications, and publications.",
  alternates: { canonical: "/resume" },
  openGraph: {
    title: "Resume · Dr Rohan Yashraj Gupta",
    description:
      "Education, work experience, skills, certifications, and publications.",
    url: "/resume",
    type: "profile",
  },
};

const PUB_LABELS: Record<Publication["type"], string> = {
  paper: "Paper",
  chapter: "Chapter",
  presentation: "Presentation",
};

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="border-t border-line py-12 first:border-t-0 first:pt-0 sm:py-14">
      <h2 className="section-heading mb-8 text-3xl">{title}</h2>
      {children}
    </section>
  );
}

// Entry row: period in a fixed left column on wider screens, stacked on mobile.
function Entry({
  period,
  children,
}: {
  period?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="grid gap-1 sm:grid-cols-[10.5rem_1fr] sm:gap-8">
      <span className="tnum pt-0.5 text-sm text-muted">{period}</span>
      <div>{children}</div>
    </li>
  );
}

const span = (start?: string, end?: string) =>
  [start, end].filter(Boolean).join(" - ");

export default async function ResumePage() {
  const [resume, settings] = await Promise.all([
    getResume(),
    getSiteSettings(),
  ]);

  const sections = [
    { id: "experience", label: "Experience", show: resume.experience.length > 0 },
    { id: "education", label: "Education", show: resume.education.length > 0 },
    { id: "certifications", label: "Certifications", show: resume.credentials.length > 0 },
    { id: "publications", label: "Publications", show: resume.publications.length > 0 },
    { id: "skills", label: "Skills", show: resume.skillGroups.length > 0 },
    { id: "milestones", label: "Milestones", show: resume.milestones.length > 0 },
  ].filter((s) => s.show);

  return (
    <>
      <PageHeader
        title="Resume"
        intro="Experience, education, credentials, and publications."
      >
        {settings.resumePdfUrl && (
          <a
            href={settings.resumePdfUrl}
            className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
            download
          >
            Download PDF
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        )}
      </PageHeader>

      <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-24 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[11rem_1fr] lg:gap-16">
        <aside className="hidden lg:block">
          <SectionNav items={sections.map(({ id, label }) => ({ id, label }))} />
        </aside>

        <div className="min-w-0 max-w-3xl">
          {resume.experience.length > 0 && (
            <Section id="experience" title="Experience">
              <ol className="space-y-10">
                {resume.experience.map((x) => (
                  <Entry key={x._id} period={span(x.start, x.end)}>
                    <h3 className="font-display text-lg font-semibold tracking-tight text-ink">
                      {x.role}
                    </h3>
                    <p className="mt-0.5 text-[0.95rem] text-muted">
                      {[x.org, x.location].filter(Boolean).join(", ")}
                    </p>
                    {x.bullets && x.bullets.length > 0 && (
                      <ul className="mt-3 list-disc space-y-1.5 pl-4 text-[0.95rem] leading-relaxed text-muted marker:text-line">
                        {x.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </Entry>
                ))}
              </ol>
            </Section>
          )}

          {resume.education.length > 0 && (
            <Section id="education" title="Education">
              <ul className="space-y-8">
                {resume.education.map((e) => (
                  <Entry key={e._id} period={span(e.start, e.end)}>
                    <h3 className="font-display text-lg font-semibold tracking-tight text-ink">
                      {e.qualification}
                    </h3>
                    <p className="mt-0.5 text-[0.95rem] text-muted">
                      {[e.institution, e.field].filter(Boolean).join(", ")}
                    </p>
                    {e.note && (
                      <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{e.note}</p>
                    )}
                  </Entry>
                ))}
              </ul>
            </Section>
          )}

          {resume.credentials.length > 0 && (
            <Section id="certifications" title="Certifications and fellowships">
              <ul className="space-y-5">
                {resume.credentials.map((c) => (
                  <Entry key={c._id} period={c.year}>
                    <p className="font-medium text-ink">{c.name}</p>
                    {c.issuer && <p className="text-[0.95rem] text-muted">{c.issuer}</p>}
                  </Entry>
                ))}
              </ul>
            </Section>
          )}

          {resume.publications.length > 0 && (
            <Section id="publications" title="Publications and presentations">
              <ul className="space-y-6">
                {resume.publications.map((pub) => (
                  <Entry
                    key={pub._id}
                    period={
                      <>
                        {pub.year}
                        <span className="ml-2 sm:ml-0 sm:mt-0.5 sm:block">{PUB_LABELS[pub.type]}</span>
                      </>
                    }
                  >
                    {pub.url ? (
                      <a
                        href={pub.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block font-medium leading-snug text-ink underline decoration-line underline-offset-4 transition-colors hover:text-indigo hover:decoration-indigo"
                      >
                        {pub.title}
                      </a>
                    ) : (
                      <p className="font-medium leading-snug text-ink">{pub.title}</p>
                    )}
                    {pub.venue && <p className="mt-0.5 text-[0.95rem] text-muted">{pub.venue}</p>}
                  </Entry>
                ))}
              </ul>
            </Section>
          )}

          {resume.skillGroups.length > 0 && (
            <Section id="skills" title="Skills">
              <div className="grid gap-8 sm:grid-cols-2">
                {resume.skillGroups.map((g) => (
                  <div key={g._id}>
                    <h3 className="mb-3 text-sm font-semibold text-ink">{g.groupName}</h3>
                    <ul className="flex flex-wrap gap-2">
                      {g.skills.map((s) => (
                        <li
                          key={s}
                          className="rounded-full border border-line bg-surface px-3 py-1 text-sm text-ink"
                        >
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {resume.milestones.length > 0 && (
            <Section id="milestones" title="Milestones">
              <ul className="space-y-6">
                {resume.milestones.map((m) => (
                  <Entry key={m._id} period={m.year}>
                    <p className="font-medium text-ink">{m.title}</p>
                    {m.description && (
                      <p className="mt-0.5 text-[0.95rem] leading-relaxed text-muted">{m.description}</p>
                    )}
                  </Entry>
                ))}
              </ul>
            </Section>
          )}
        </div>
      </div>
    </>
  );
}
