import Link from "next/link";
import { ExtensionIcon } from "@/components/ExtensionIcon";
import { FeaturedApps } from "@/components/FeaturedApps";
import { visibleIn } from "@/lib/edition";
import { errorMessage } from "@/lib/http";
import { siteUrl, toRegistryEntry } from "@/lib/registry";
import { getDownloads, listExtensions } from "@/lib/store";
import type { RegistryEntry } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const { q = "", category = "" } = await searchParams;
  let entries: RegistryEntry[] = [];
  let problem = "";
  try {
    const records = (await listExtensions()).filter((r) => r.published);
    const downloads = await getDownloads(records.map((r) => r.id));
    entries = records
      .map((r) => toRegistryEntry(r, downloads[r.id] ?? 0, siteUrl()))
      .filter((e): e is RegistryEntry => e !== null)
      // The website lists what plain Gratux can install: Pro-only extensions (pro.* permissions) are Gratux Pro only.
      .filter((e) => visibleIn("gratux", e));
  } catch (e) {
    problem = errorMessage(e);
  }

  const categories = [...new Set(entries.flatMap((e) => e.categories))].sort();
  const needle = q.trim().toLowerCase();
  const shown = entries
    .filter((e) => !category || e.categories.includes(category))
    .filter((e) => !needle || [e.name, e.id, e.description, e.publisher].some((s) => s.toLowerCase().includes(needle)));

  return (
    <main className="container page">
      <section className="hero">
        <h1>Gratux</h1>
        <p>Get the apps, then browse extensions and install them from the Extensions page inside the Gratux app. Packages are checksum-verified before anything is extracted.</p>
      </section>

      <FeaturedApps />

      <section className="hero" style={{ marginTop: 32 }}>
        <h2>Extensions for Gratux</h2>
        <p className="row">
          <Link className="btn ghost" href="/submit">Submit your extension</Link>
          <Link className="btn ghost" href="/docs">SDK documentation</Link>
          <Link className="btn ghost" href="/docs/cli">Commands</Link>
        </p>
        <form className="search" action="/" method="get">
          <input type="search" name="q" defaultValue={q} placeholder="Search extensions" aria-label="Search extensions" />
          <select name="category" defaultValue={category} aria-label="Category" style={{ width: "auto" }}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button className="btn" type="submit">Search</button>
        </form>
      </section>

      {problem && <div className="notice error">Could not load the catalogue: {problem}</div>}

      {!problem && shown.length === 0 && (
        <div className="notice">{entries.length === 0 ? "No extensions have been published yet." : "No extensions match your search."}</div>
      )}

      <div className="grid">
        {shown.map((e) => (
          <Link key={e.id} href={`/extensions/${encodeURIComponent(e.id)}`} className="card">
            <div className="row">
              <ExtensionIcon name={e.name} icon={e.icon} />
              <div>
                <h3>{e.name}</h3>
                <span className="mono" style={{ color: "var(--muted)" }}>{e.publisher}</span>
              </div>
              {e.verified && <span className="tag ok" style={{ marginLeft: "auto" }}>Verified</span>}
            </div>
            <p className="desc">{e.description || "No description."}</p>
            <div className="row">
              {e.categories.slice(0, 3).map((c) => (
                <span key={c} className="tag">{c}</span>
              ))}
            </div>
            <div className="meta">
              <span>v{e.version}</span>
              <span>{e.downloads.toLocaleString("en-US")} downloads</span>
            </div>
          </Link>
        ))}
      </div>

      <footer style={{ marginTop: 48 }}>
        gratux.studic.in · <Link href="/apps">Apps</Link> ·{" "}
        <Link href="/api/v1/registry">registry.json</Link> ·{" "}
        <Link href="/docs">SDK docs</Link> · <Link href="/privacy">Privacy</Link> ·{" "}
        <Link href="/terms">Terms</Link>
      </footer>
    </main>
  );
}
