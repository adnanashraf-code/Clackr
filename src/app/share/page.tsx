import type { Metadata } from "next";
import ShareClient from "./ShareClient";
import { SITE_URL } from "@/lib/siteConfig";

/**
 * Static metadata for the /share route.
 * Always uses og.png as the social card image.
 * Marked noindex because ShareClient redirects visitors back to /.
 */
export const metadata: Metadata = {
  title: {
    absolute: "clackr — Typing Speed Test",
  },
  description:
    "Think you can beat my typing speed? Try clackr, a minimal distraction-free typing test.",
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: "clackr — Typing Speed Test",
    description:
      "Think you can beat my typing speed? Try clackr, a minimal distraction-free typing test.",
    url: `${SITE_URL}/share`,
    siteName: "clackr",
    images: [
      {
        url: `${SITE_URL}/og.png?v=2`,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "clackr — Typing Speed Test",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "clackr — Typing Speed Test",
    description:
      "Think you can beat my typing speed? Try clackr, a minimal distraction-free typing test.",
    images: [`${SITE_URL}/og.png?v=2`],
  },
};

export default function SharePage() {
  return <ShareClient />;
}
