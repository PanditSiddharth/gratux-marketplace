import Link from "next/link";
import { UploadForm } from "@/components/admin/UploadForm";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { CATEGORY_SUGGESTIONS, compareVersions } from "@/lib/gratux";
import { errorMessage } from "@/lib/http";
import { activeAppReleases } from "@/lib/registry";
import { getAppDownloads, getDownloads, listApps, listExtensions } from "@/lib/store";
import { countPendingSubmissions } from "@/lib/submissions";
import type { AppRecord, ExtensionRecord } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin" };

export default async function AdminPage() {
  let records: ExtensionRecord[] = [];
  let apps: AppRecord[] = [];
  let downloads: Record<string, number> = {};
  let appDownloads: Record<string, number> = {};
  let pending = 0;
  let problem = "";
  try {
    records = await listExtensions();
    apps = await listApps();
    downloads = await getDownloads(records.map((r) => r.id));
    appDownloads = await getAppDownloads(apps.map((r) => r.id));
    pending = await countPendingSubmissions();
  } catch (e) {
    problem = errorMessage(e);
  }

  const total = Object.values(downloads).reduce((a, b) => a + b, 0);
  const categories = [...new Set([...CATEGORY_SUGGESTIONS, ...records.flatMap((r) => r.categories)])];

  return (
    <main className="container page">
      <div className="row" style={{ marginBottom: 18 }}>
        <h1 style={{ margin: 0 }}>Admin</h1>
        <span className="spacer" />
        <Link href="/admin/submissions">
          Submissions {pending > 0 ? <span className="tag warn">{pending}</span> : null}
        </Link>
        <Link href="/apps" target="_blank">Public apps ↗</Link>
        <LogoutButton />
      </div>

      {problem && <div className="notice error">{problem}</div>}

      <div className="stats">
        <div className="stat"><b>{records.length}</b><span>Extensions</span></div>
        <div className="stat"><b>{apps.length}</b><span>Android apps</span></div>
        <div className="stat"><b>{records.filter((r) => r.published).length}</b><span>Published extensions</span></div>
        <div className="stat"><b>{records.reduce((n, r) => n + r.releases.length, 0)}</b><span>Releases</span></div>
        <div className="stat"><b>{total.toLocaleString("en-US")}</b><span>Downloads</span></div>
        <div className="stat"><b>{pending}</b><span>Pending review</span></div>
      </div>

      <UploadForm categories={categories} />

      <div className="panel" id="apps">
        <h2>Android apps</h2>
        <p style={{ color: "var(--muted)" }}>
          Publish signed APKs directly to R2 with <code>npm run publish:app -- --apk /path/to/app.apk</code>.
          The command verifies Android metadata and signatures; use each app&apos;s management page for releases and listing settings.
        </p>
        {apps.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>No Android apps published yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>App</th><th>Latest</th><th>Downloads</th><th>Status</th></tr></thead>
              <tbody>
                {apps.map((app) => {
                  const latest = activeAppReleases(app)[0];
                  const live = Boolean(latest || app.playStoreUrl);
                  return (
                    <tr key={app.id}>
                      <td>
                        <Link href={`/admin/apps/${encodeURIComponent(app.id)}`}><b>{app.name}</b></Link>
                        <div className="mono" style={{ color: "var(--muted)" }}>{app.packageId}</div>
                      </td>
                      <td>{latest ? `${latest.version} (${latest.versionCode})` : app.playStoreUrl ? "Google Play" : "—"}</td>
                      <td>{(appDownloads[app.id] ?? 0).toLocaleString("en-US")}</td>
                      <td><span className={app.published && live ? "tag ok" : "tag warn"}>
                        {app.published ? (live ? "Published" : "No live release") : "Draft"}
                      </span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel">
        <h2>Extensions</h2>
        {records.length === 0 ? (
          <p style={{ color: "var(--muted)", margin: 0 }}>Nothing uploaded yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Extension</th><th>Latest</th><th className="hide-sm">Downloads</th><th>Status</th></tr>
              </thead>
              <tbody>
                {records.map((r) => {
                  const live = r.releases.filter((x) => !x.yanked).sort((a, b) => compareVersions(b.version, a.version))[0];
                  return (
                    <tr key={r.id}>
                      <td>
                        <Link href={`/admin/extensions/${encodeURIComponent(r.id)}`}><b>{r.name}</b></Link>
                        <div className="mono" style={{ color: "var(--muted)" }}>{r.id}</div>
                      </td>
                      <td>{live ? live.version : "—"}</td>
                      <td className="hide-sm">{(downloads[r.id] ?? 0).toLocaleString("en-US")}</td>
                      <td>
                        <span className={r.published && live ? "tag ok" : "tag warn"}>{r.published ? (live ? "Published" : "No live release") : "Draft"}</span>{" "}
                        {r.verified && <span className="tag ok">Verified</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
