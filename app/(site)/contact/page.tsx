import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { ContactForm } from "@/components/contact-form";
import { SocialLinks } from "@/components/social-links";
import { getAuthor, getSiteSettings } from "@/sanity/lib/queries";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch about actuarial work, teaching, or writing.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact · Dr. Rohan Yashraj Gupta",
    description: "Get in touch about actuarial work, teaching, or writing.",
    url: "/contact",
    type: "website",
  },
};

export default async function ContactPage() {
  const [author, settings] = await Promise.all([getAuthor(), getSiteSettings()]);
  // Email is shown on its own above; list the remaining profiles.
  const profiles = settings.socialLinks.filter((s) => s.platform !== "email");
  return (
    <>
      <PageHeader
        title="Contact"
        intro="For actuarial work, AI projects, teaching, speaking, or publishing enquiries."
      />
      <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-24 pt-12 sm:px-8 sm:pt-16 md:grid-cols-[1fr_1.6fr] lg:gap-20">
        <div className="space-y-10">
          {author.email && (
            <div>
              <p className="label mb-2">Email</p>
              <a
                href={`mailto:${author.email}`}
                className="text-lg font-medium text-ink underline decoration-line underline-offset-4 transition-colors hover:text-indigo hover:decoration-indigo"
              >
                {author.email}
              </a>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Or use the form. I reply to every message by email.
              </p>
            </div>
          )}
          {profiles.length > 0 && (
            <div>
              <p className="label mb-3">Profiles</p>
              <SocialLinks links={profiles} variant="labels" />
            </div>
          )}
        </div>
        <div className="card p-6 sm:p-8">
          <ContactForm />
        </div>
      </section>
    </>
  );
}
