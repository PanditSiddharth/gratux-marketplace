import Link from "next/link";
import { COMPARISONS, FAQ, FEATURES, SUMMARY, SITE } from "@/lib/site-content";
import { getPlayReleases } from "@/lib/play-releases";
import { getApp } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = {
  title: { absolute: "Gratux: mobile IDE with Linux terminal for Android (official site)" },
  description: SUMMARY,
  alternates: { canonical: "/" },
};

export default async function Home() {
  const app = await getApp("gratux").catch(() => null);
  const [latest] = await getPlayReleases();
  const VERSION = latest.version;
  const playUrl = app?.published ? app.playStoreUrl : "";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Gratux",
    url: SITE,
    description: SUMMARY,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Android 11+",
    softwareVersion: VERSION,
    dateModified: latest.date,
    featureList: FEATURES.map((f) => f.title),
  };

  return (
    <main className="container page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="gx-hero">
        <div>
          <p className="gx-pill">Version {VERSION} · Android 11+</p>
          <h1>Your whole dev setup, in your pocket</h1>
          <p className="gx-lead">{SUMMARY}</p>
          <div className="row">
            {playUrl ? <a className="btn" href={playUrl}>Get Gratux on Google Play</a> : <span className="tag">Coming to Google Play</span>}
            <Link className="btn ghost" href="/features">See all features</Link>
          </div>
        </div>
        <pre className="gx-term" aria-label="Example Gratux terminal commands">{`$ gtx install nodejs
$ code .
$ npm run dev
$ gratux preview 3000
$ gratux-notification --title Build --content Done
$ gratux chat "fix this error"`}</pre>
      </section>

      <nav className="gx-jump" aria-label="On this page">
        <a href="#features">Features</a>
        <a href="#terminal">Terminal</a>
        <a href="#compare">Compare</a>
        <a href="#questions">Questions</a>
      </nav>

      <h2 id="features">Everything in one app</h2>
      <div className="gx-list">
        {FEATURES.map((f) => (
          <Link key={f.slug} href={`/features/${f.slug}`}>
            <h3>{f.title}</h3>
            <span>{f.summary}</span>
          </Link>
        ))}
      </div>

      <h2 id="terminal">A Termux compatible terminal, plus a GUI</h2>
      <p>
        Install packages with <code>gtx</code> and use Android features from scripts with <code>gratux-</code> commands.{" "}
        <Link href="/docs/terminal">See all terminal commands</Link>.
      </p>

      <h2 id="compare">How Gratux compares</h2>
      <p>See where Gratux is the better choice and where another app is.</p>
      <div className="gx-list">
        {COMPARISONS.map((c) => (
          <Link key={c.slug} href={`/compare/${c.slug}`}>
            <h3>Gratux vs {c.other}</h3>
            <span>{c.verdict}</span>
          </Link>
        ))}
      </div>

      <h2 id="questions">Common questions</h2>
      {FAQ.slice(0, 4).map(([q, a]) => (
        <details key={q} className="gx-faq"><summary>{q}</summary><p>{a}</p></details>
      ))}
      <p><Link href="/faq">All questions</Link>. Gratux Pro is in alpha: <Link href="/pro">read about it</Link>.</p>
    </main>
  );
}
