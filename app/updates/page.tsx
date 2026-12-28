import type { Metadata } from "next";
import { PLAY_URL, RELEASES } from "@/lib/releases";
import { SITE, SUMMARY } from "@/lib/site-content";

const latest = RELEASES[0];
const title = `What's new in Gratux ${latest.version}`;
const description = `Latest Google Play release: Gratux ${latest.version} (build ${latest.versionCode}), updated ${latest.date}. Version history and new features of the Android mobile IDE.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE}/updates` },
  openGraph: { title, description, url: `${SITE}/updates`, images: ["/gratux/icon-512.png"] },
};

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Gratux",
  description: SUMMARY,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Android 11+",
  softwareVersion: latest.version,
  dateModified: latest.date,
  releaseNotes: [...latest.features, ...(latest.fixes ?? [])].join(". "),
  installUrl: PLAY_URL,
  url: `${SITE}/updates`,
};

export default function UpdatesPage() {
  return (
    <main className="container page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <h1>Gratux updates</h1>
      <p>
        The latest Google Play release is Gratux {latest.version} (build {latest.versionCode}),
        updated on <time dateTime={latest.date}>{formatDate(latest.date)}</time>.
      </p>
      <p>
        <a className="btn" href={PLAY_URL} rel="noopener noreferrer">Get it on Google Play ↗</a>
      </p>

      {RELEASES.map((r) => (
        <section key={r.version} id={`v${r.version}`} className="panel">
          <h2>Gratux {r.version}</h2>
          <p style={{ color: "var(--muted)" }}>
            Build {r.versionCode}, <time dateTime={r.date}>{formatDate(r.date)}</time>
          </p>
          <h3>New features</h3>
          <ul>{r.features.map((f) => <li key={f}>{f}</li>)}</ul>
          {r.fixes?.length ? (
            <>
              <h3>Fixes</h3>
              <ul>{r.fixes.map((f) => <li key={f}>{f}</li>)}</ul>
            </>
          ) : null}
        </section>
      ))}
    </main>
  );
}
