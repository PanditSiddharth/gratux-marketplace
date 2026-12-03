import type { Metadata } from "next";
import Link from "next/link";
import { ExtensionIcon } from "@/components/ExtensionIcon";
import { errorMessage } from "@/lib/http";
import { activeAppReleases } from "@/lib/registry";
import { getAppDownloads, listApps } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Apps",
  description: "Gratux editions: the safe Google Play build and the unrestricted Pro APK.",
};

export default async function AppsPage() {
  let apps: Awaited<ReturnType<typeof listApps>> = [];
  let downloads: Record<string, number> = {};
  let problem = "";
  try {
    apps = (await listApps()).filter((record) => record.published);
    downloads = await getAppDownloads(apps.map((record) => record.id));
  } catch (e) {
    problem = errorMessage(e);
  }

  return (
    <main className="container page">
      <section className="hero">
        <h1>Gratux apps</h1>
        <p>
          The green <b>Gratux</b> Play edition is the safe, store-distributed build. The red
          <b> Gratux Pro</b> edition is the unrestricted power-user build (no storage limits,
          exec from app storage) and is published here as a signed APK, outside the store.
        </p>
        <p className="row">
          <a className="btn ghost" href="https://github.com/PanditSiddharth/gratux" rel="noopener noreferrer">
            Play edition source ↗
          </a>
          <Link className="btn ghost" href="/privacy">Privacy policy</Link>
        </p>
      </section>

      {problem && <div className="notice error">Could not load the app list: {problem}</div>}

      {!problem && apps.length === 0 && (
        <div className="notice">No downloadable apps have been published yet.</div>
      )}

      <div className="grid">
        {apps.map((record) => {
          const latest = activeAppReleases(record)[0];
          if (!latest && !record.playStoreUrl) return null;
          return (
            <Link key={record.id} href={`/apps/${encodeURIComponent(record.id)}`} className="card">
              <div className="row">
                <ExtensionIcon name={record.name} icon={record.icon} />
                <div>
                  <h3>{record.name}</h3>
                  <span className="mono" style={{ color: "var(--muted)" }}>{record.packageId}</span>
                </div>
                <span className="tag ok" style={{ marginLeft: "auto" }}>{latest ? "APK" : "Google Play"}</span>
              </div>
              <p className="desc">{record.description || "No description."}</p>
              <div className="row">
                {record.categories.slice(0, 3).map((c) => (
                  <span key={c} className="tag">{c}</span>
                ))}
              </div>
              <div className="meta">
                {latest ? (
                  <>
                    <span>v{latest.version} ({latest.versionCode})</span>
                    <span>{(downloads[record.id] ?? 0).toLocaleString("en-US")} downloads</span>
                  </>
                ) : (
                  <>
                    <span>Google Play edition</span>
                    <span>Safe build</span>
                  </>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      <footer style={{ marginTop: 48 }}>
        <Link href="/">Extensions</Link> · <Link href="/docs">SDK docs</Link> ·{" "}
        <Link href="/api/v1/apps">apps.json</Link> · <Link href="/privacy">Privacy</Link>
      </footer>
    </main>
  );
}
