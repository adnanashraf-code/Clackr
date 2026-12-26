import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Keyboard } from "lucide-react";
import { SITE_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Typing Guide, WPM Calculator & FAQ",
  description:
    "Learn how Words Per Minute (WPM), raw speed, accuracy, and consistency are calculated on clackr. Explore typing modes, keyboard shortcuts, touch-typing tips, and frequently asked questions.",
  alternates: {
    canonical: `${SITE_URL}/guide`,
  },
  openGraph: {
    title: "Typing Guide, WPM Calculator & FAQ | clackr",
    description:
      "Understand WPM math, typing test modes, mechanical keyboard shortcuts, and touch-typing practice tips on clackr.",
    url: `${SITE_URL}/guide`,
    siteName: "clackr",
    images: [
      {
        url: `${SITE_URL}/og.png?v=2`,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "clackr — Typing Guide & FAQ",
      },
    ],
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Typing Guide, WPM Calculator & FAQ | clackr",
    description:
      "Understand WPM math, typing modes, shortcuts, and FAQ on clackr.",
    images: [`${SITE_URL}/og.png?v=2`],
  },
};

const FAQS = [
  {
    question: "How is typing speed (WPM) calculated on clackr?",
    answer:
      "Words Per Minute (WPM) is calculated by taking the total number of correct characters typed divided by 5 (the standard word-length unit) and dividing by elapsed time in minutes.",
  },
  {
    question: "What is the difference between WPM and Raw WPM?",
    answer:
      "Raw WPM counts every keystroke you type divided by 5 per minute, including errors. Net WPM counts only correctly matched characters, giving a more accurate picture of real typing speed.",
  },
  {
    question: "Is clackr free to use for typing practice?",
    answer:
      "Yes. clackr is 100% free, open, and distraction-free with no registration or account setup required. Your typing history and settings stay in your browser.",
  },
  {
    question: "How does clackr measure typing consistency?",
    answer:
      "Consistency tracks how steady your typing pace is second by second across a test using the coefficient of variation of your WPM history. Fewer spikes and pauses mean a higher consistency score.",
  },
  {
    question: "Does clackr work on mobile phones and mechanical keyboards?",
    answer:
      "Yes. clackr supports physical desktop keyboards with an interactive 75% virtual keyboard and low-latency Web Audio switch sounds, plus mobile soft keyboards like Gboard and iOS Keyboard.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${SITE_URL}/guide#faq`,
  mainEntity: FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function GuidePage() {
  return (
    <div className="h-[100dvh] overflow-y-auto bg-clackr-bg text-clackr-fg">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
        }}
      />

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
        <main className="flex flex-col gap-10">
          <section className="flex flex-col gap-3">
            <h1 className="font-mono text-3xl md:text-4xl font-extrabold tracking-tight text-clackr-fg">
              Typing Guide, WPM Calculator &amp; FAQ
            </h1>
            <p className="font-sans text-sm md:text-base text-clackr-muted leading-relaxed">
              Everything you need to understand your typing speed metrics, choose the right
              practice mode, and build faster, more consistent touch typing with clackr.
            </p>
          </section>

          {/* WPM Formula */}
          <section className="flex flex-col gap-4 border-t border-clackr-muted/15 pt-8">
            <h2 className="font-mono text-xl font-bold text-clackr-accent">
              How WPM, Accuracy &amp; Consistency Work
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-clackr-muted/15 bg-clackr-fg/[0.02]">
                <h3 className="font-mono text-sm font-bold text-clackr-fg mb-1">Net WPM</h3>
                <p className="font-sans text-xs md:text-sm text-clackr-muted leading-relaxed">
                  (Correct characters / 5) divided by elapsed minutes. Uses the standard 5-character
                  word benchmark so results compare fairly across different texts.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-clackr-muted/15 bg-clackr-fg/[0.02]">
                <h3 className="font-mono text-sm font-bold text-clackr-fg mb-1">Raw WPM</h3>
                <p className="font-sans text-xs md:text-sm text-clackr-muted leading-relaxed">
                  (Total keystrokes / 5) divided by elapsed minutes, including mistyped keys before
                  corrections. Useful for measuring pure hand speed.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-clackr-muted/15 bg-clackr-fg/[0.02]">
                <h3 className="font-mono text-sm font-bold text-clackr-fg mb-1">Accuracy</h3>
                <p className="font-sans text-xs md:text-sm text-clackr-muted leading-relaxed">
                  Percentage of keystrokes matching the expected character. Focusing on 97%+
                  accuracy first almost always unlocks faster long-term speed gains.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-clackr-muted/15 bg-clackr-fg/[0.02]">
                <h3 className="font-mono text-sm font-bold text-clackr-fg mb-1">Consistency</h3>
                <p className="font-sans text-xs md:text-sm text-clackr-muted leading-relaxed">
                  Derived from the variance of your second-by-second WPM curve. Steady rhythm with
                  fewer stops yields a higher consistency percentage.
                </p>
              </div>
            </div>
          </section>

          {/* Test Modes */}
          <section className="flex flex-col gap-4 border-t border-clackr-muted/15 pt-8">
            <h2 className="font-mono text-xl font-bold text-clackr-accent">Typing Test Modes</h2>
            <ul className="flex flex-col gap-3 font-sans text-sm text-clackr-muted leading-relaxed">
              <li>
                <strong className="font-mono text-clackr-fg">Time (15s / 30s / 60s / 120s):</strong>{" "}
                Classic countdown speed tests, plus custom durations up to 1 hour.
              </li>
              <li>
                <strong className="font-mono text-clackr-fg">Words (10 / 25 / 50 / 100):</strong>{" "}
                Fixed word-count sprints ideal for short warmups and endurance drills.
              </li>
              <li>
                <strong className="font-mono text-clackr-fg">Quotes:</strong> Real literary and
                historical passages for natural punctuation and cadence practice.
              </li>
              <li>
                <strong className="font-mono text-clackr-fg">Code:</strong> Real programming
                snippets to sharpen symbol, bracket, and camelCase accuracy.
              </li>
              <li>
                <strong className="font-mono text-clackr-fg">Zen:</strong> Unpressured free-form
                typing without a countdown clock.
              </li>
            </ul>
          </section>

          {/* Keyboard Shortcuts */}
          <section className="flex flex-col gap-4 border-t border-clackr-muted/15 pt-8">
            <h2 className="font-mono text-xl font-bold text-clackr-accent">Keyboard Shortcuts</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
              <div className="p-3 rounded-xl border border-clackr-muted/15 bg-clackr-fg/[0.02] flex items-center justify-between">
                <kbd className="px-2 py-0.5 rounded bg-clackr-accent/15 text-clackr-accent font-bold">
                  Tab
                </kbd>
                <span className="text-clackr-muted">Quick restart</span>
              </div>
              <div className="p-3 rounded-xl border border-clackr-muted/15 bg-clackr-fg/[0.02] flex items-center justify-between">
                <kbd className="px-2 py-0.5 rounded bg-clackr-accent/15 text-clackr-accent font-bold">
                  Esc
                </kbd>
                <span className="text-clackr-muted">Toggle settings</span>
              </div>
              <div className="p-3 rounded-xl border border-clackr-muted/15 bg-clackr-fg/[0.02] flex items-center justify-between">
                <kbd className="px-2 py-0.5 rounded bg-clackr-accent/15 text-clackr-accent font-bold">
                  K
                </kbd>
                <span className="text-clackr-muted">Toggle keyboard</span>
              </div>
            </div>
          </section>

          {/* Visible FAQ (matches FAQPage JSON-LD 1:1) */}
          <section className="flex flex-col gap-4 border-t border-clackr-muted/15 pt-8">
            <h2 className="font-mono text-xl font-bold text-clackr-accent">
              Frequently Asked Questions
            </h2>
            <div className="flex flex-col gap-4">
              {FAQS.map((item) => (
                <article
                  key={item.question}
                  className="p-4 rounded-xl border border-clackr-muted/15 bg-clackr-fg/[0.02]"
                >
                  <h3 className="font-mono text-sm font-bold text-clackr-fg mb-1.5">
                    {item.question}
                  </h3>
                  <p className="font-sans text-sm text-clackr-muted leading-relaxed">
                    {item.answer}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* CTA */}
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-clackr-accent text-clackr-bg font-mono text-xs font-extrabold hover:brightness-110 transition-all"
            >
              <span>Start a Typing Test</span>
            </Link>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-clackr-muted/15 pt-5 pb-6 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-clackr-muted">
          <span>clackr — Minimal Typing Speed Test</span>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-clackr-fg transition-colors">
              Typing Test
            </Link>
            <Link href="/privacy" className="hover:text-clackr-fg transition-colors">
              Privacy Policy
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
