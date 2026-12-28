import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { SUMMARY } from "@/lib/site-content";
import "./globals.css";
import "./site.css";

const DEFAULT_SITE = "https://gratux.studic.in";

/**
 * metadataBase must be an absolute URL. A SITE_URL without a scheme
 * ("gratux.studic.in") or with stray whitespace used to make `new URL()` throw,
 * which turned every page of the site into a 500 error. Normalise it and fall
 * back to the default instead of crashing.
 */
function metadataBaseUrl(): URL {
  const raw = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "").trim();
  if (!raw) return new URL(DEFAULT_SITE);
  for (const candidate of [raw, `https://${raw}`]) {
    try {
      return new URL(candidate);
    } catch {
      /* try the next form */
    }
  }
  return new URL(DEFAULT_SITE);
}

export const metadata: Metadata = {
  title: { default: "Gratux: mobile IDE for Android", template: "%s | Gratux" },
  description: SUMMARY,
  metadataBase: metadataBaseUrl(),
  openGraph: { siteName: "Gratux", type: "website", images: ["/gratux/icon-512.png"] },
  icons: { icon: "/gratux/icon-512.png" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteNav />
        {children}
        <footer className="container gx-foot">
          <Link href="/features">Features</Link>
          <Link href="/updates">Updates</Link>
          <Link href="/compare">Compare</Link>
          <Link href="/extensions">Extensions</Link>
          <Link href="/submit">Submit an extension</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/docs">Docs</Link>
          <Link href="/api/v1/registry">Registry API</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/pro">Gratux Pro (alpha)</Link>
        </footer>
      </body>
    </html>
  );
}
