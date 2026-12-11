import type { Metadata, Viewport } from "next";
import { draftMode } from "next/headers";
import { Geist_Mono, Inter, Newsreader } from "next/font/google";
import { VisualEditing } from "next-sanity/visual-editing";
import { SanityLive } from "@/sanity/lib/live";
import { isSanityConfigured } from "@/sanity/env";
import { Providers } from "@/components/theme-provider";
import { siteName, siteUrl } from "@/lib/site";
import { ogImage, siteDescription, siteKeywords } from "@/lib/seo";
import { Analytics } from "@vercel/analytics/next"
import "./globals.css";

// Inter: one professional sans family for headings, body and UI. The
// variable font's optical-size axis tightens letterforms at display sizes.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  axes: ["opsz"],
});
// Newsreader: serif used only for the name in the header.
const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-newsreader",
  display: "swap",
});
// Geist Mono — sparse mono meta labels and code (variable font).
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

// Tints the mobile browser's toolbar to match the page in each theme.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f7f3" },
    { media: "(prefers-color-scheme: dark)", color: "#161615" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName}, Actuary, Researcher, Educator`,
    template: `%s · ${siteName}`,
  },
  description: siteDescription,
  keywords: siteKeywords,
  applicationName: siteName,
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  publisher: siteName,
  category: "Actuarial Science",
  alternates: { canonical: "/" },
  formatDetection: { email: false, address: false, telephone: false },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    siteName,
    title: `${siteName}, Actuary, Researcher, Educator`,
    description: siteDescription,
    url: siteUrl,
    locale: "en_US",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteName}, Actuary, Researcher, Educator`,
    description: siteDescription,
    images: [ogImage.url],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { isEnabled: isDraft } = await draftMode();
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${newsreader.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Analytics />
        <Providers>
          {children}
          {isSanityConfigured && <SanityLive />}
          {isDraft && <VisualEditing />}
        </Providers>
      </body>
    </html>
  );
}
