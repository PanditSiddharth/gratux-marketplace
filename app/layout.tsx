import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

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
  title: { default: "Gratux Marketplace", template: "%s | Gratux Marketplace" },
  description: "Gratux apps and extensions for the Gratux mobile IDE.",
  metadataBase: metadataBaseUrl(),
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <div className="container">
            <Link href="/" className="brand">
              Gratux<span> Marketplace</span>
            </Link>
            <div className="spacer" />
            <Link href="/apps">Apps</Link>
            <Link href="/pro">Gratux Pro</Link>
            <Link href="/docs/cli">Commands</Link>
            <Link href="/docs" className="hide-sm">SDK Docs</Link>
            <Link href="/docs/pro" className="hide-sm">Pro API</Link>
            <Link href="/docs/engine" className="hide-sm">Kotlin Engine</Link>
            <Link href="/docs/preview" className="hide-sm">Preview Panel</Link>
            <Link href="/submit" className="hide-sm">Submit</Link>
            <Link href="/privacy" className="hide-sm">Privacy</Link>
            <Link href="/api/v1/registry" className="hide-sm">Registry API</Link>
            <Link href="/admin" className="hide-sm">Admin</Link>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
