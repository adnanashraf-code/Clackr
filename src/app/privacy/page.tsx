import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Keyboard, ShieldCheck } from "lucide-react";
import { SITE_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how clackr handles your data: typing history stays locally in your browser, aggregate traffic uses cookieless Vercel Web Analytics, and no GPS or precise location is collected.",
  alternates: {
    canonical: `${SITE_URL}/privacy`,
  },
  openGraph: {
    title: "Privacy Policy | clackr",
    description:
      "Your typing results stay locally in your browser. Zero cookies, zero personal tracking, and no precise location access.",
    url: `${SITE_URL}/privacy`,
    siteName: "clackr",
    images: [
      {
        url: `${SITE_URL}/og.png?v=2`,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "clackr — Privacy Policy",
      },
    ],
    type: "website",
  },
};

export default function PrivacyPage() {
  return (
    <div className="h-[100dvh] overflow-y-auto bg-clackr-bg text-clackr-fg">
      <div className="max-w-3xl mx-auto px-5 py-8 md:py-12 flex flex-col gap-10">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-clackr-muted/15 pb-5">
          <Link
            href="/"
            className="flex items-center gap-2 text-clackr-muted hover:text-clackr-fg transition-colors"
          >
            <Keyboard className="w-5 h-5 text-clackr-accent" />
            <span className="font-mono text-lg font-bold tracking-tight text-clackr-fg">
              clack<span className="text-clackr-accent">r</span>
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded-lg border border-clackr-muted/20 text-clackr-muted hover:text-clackr-fg hover:border-clackr-accent/40 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Typing Test</span>
          </Link>
        </header>

        {/* Main Content */}
        <main className="flex flex-col gap-8">
          <section className="flex flex-col gap-3">
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-clackr-accent font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Privacy-First Typing</span>
            </div>
            <h1 className="font-mono text-3xl md:text-4xl font-extrabold tracking-tight text-clackr-fg">
              Privacy Policy
            </h1>
            <p className="font-sans text-xs text-clackr-muted font-mono">
              Last updated: December 26, 2026
            </p>
            <p className="font-sans text-sm md:text-base text-clackr-muted leading-relaxed">
              clackr is built to be fast, minimal, and respectful of your privacy. You do not need
              an account to practice typing, and your typed text is never uploaded to a database.
            </p>
          </section>

          <section className="flex flex-col gap-3 border-t border-clackr-muted/15 pt-7">
            <h2 className="font-mono text-lg font-bold text-clackr-fg">
              1. Local Browser Storage
            </h2>
            <p className="font-sans text-sm text-clackr-muted leading-relaxed">
              Your preferences (theme, sound profile, keyboard visibility, font choice), typing test
              history, personal best scores, and missed practice words are stored solely in your
              browser&apos;s <code className="font-mono text-xs text-clackr-fg">localStorage</code>.
              You can wipe this data at any time from Settings or History.
            </p>
          </section>

          <section className="flex flex-col gap-3 border-t border-clackr-muted/15 pt-7">
            <h2 className="font-mono text-lg font-bold text-clackr-fg">
              2. Aggregate Traffic Analytics
            </h2>
            <p className="font-sans text-sm text-clackr-muted leading-relaxed">
              clackr uses Vercel Web Analytics to understand aggregate site traffic such as page
              views, referrers, and approximate country or region counts. It operates without
              advertising cookies, does not build individual user profiles, and does not access GPS
              or precise device location.
            </p>
          </section>

          <section className="flex flex-col gap-3 border-t border-clackr-muted/15 pt-7">
            <h2 className="font-mono text-lg font-bold text-clackr-fg">
              3. Anonymous Global Visit Counter
            </h2>
            <p className="font-sans text-sm text-clackr-muted leading-relaxed">
              When you open the Settings modal, clackr fetches an anonymous aggregate visit count
              from <code className="font-mono text-xs text-clackr-fg">abacus.jasoncameron.dev</code>{" "}
              (at most one increment per browser session). No typing data, name, or personal score
              is included in that request.
            </p>
          </section>

          <section className="flex flex-col gap-3 border-t border-clackr-muted/15 pt-7">
            <h2 className="font-mono text-lg font-bold text-clackr-fg">
              4. Exports &amp; Sharing
            </h2>
            <p className="font-sans text-sm text-clackr-muted leading-relaxed">
              Result cards (PNG), JSON/CSV statistics, and Word Review reports are generated locally
              in your browser. Sharing to X (Twitter) only opens a pre-filled post window after you
              explicitly click the button.
            </p>
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t border-clackr-muted/15 pt-5 pb-6 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-clackr-muted">
          <span>clackr — Minimal Typing Speed Test</span>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-clackr-fg transition-colors">
              Typing Test
            </Link>
            <Link href="/guide" className="hover:text-clackr-fg transition-colors">
              Guide &amp; FAQ
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
