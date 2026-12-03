import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExtensionIcon } from "@/components/ExtensionIcon";
import { activeAppReleases, appDownloadUrl, siteUrl } from "@/lib/registry";
import { getApp, getAppDownloads } from "@/lib/store";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const record = await getApp(decodeURIComponent(id)).catch(() => null);
  return {
    title: record?.published ? record.name : "App",
    description: record?.description,
  };
}

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export default async function AppPage({ params }: Props) {
  const { id } = await params;
  const record = await getApp(decodeURIComponent(id)).catch(() => null);
  if (!record || !record.published) notFound();
  const releases = activeAppReleases(record);
  const latest = releases[0];
  if (!latest && !record.playStoreUrl) notFound();

  const downloads = (await getAppDownloads([record.id]).catch((): Record<string, number> => ({})))[record.id] ?? 0;
  const base = siteUrl();

  return (
    <main className="container page">
      <p><Link href="/apps">← All apps</Link></p>

      <div className="row" style={{ gap: 16, marginBottom: 18 }}>
        <ExtensionIcon name={record.name} icon={record.icon} big />
        <div>
          <h1 style={{ margin: 0 }}>{record.name}</h1>
          <div className="row" style={{ color: "var(--muted)" }}>
            <span className="mono">{record.packageId}</span>
            <span>·</span>
            <span>{record.publisher}</span>
          </div>
        </div>
      </div>

      <div className="row" style={{ marginBottom: 18 }}>
        {latest ? (
          <>
            <span className="tag">v{latest.version} ({latest.versionCode})</span>
            <span className="tag">Android API {latest.minSdk}+</span>
            <span className="tag">{formatSize(latest.size)}</span>
            <span className="tag">{latest.abis.length ? latest.abis.join(" · ") : "Universal APK"}</span>
            <span className="tag">{downloads.toLocaleString("en-US")} downloads</span>
          </>
        ) : (
          <>
            <span className="tag ok">Google Play</span>
            <span className="tag">Safe edition</span>
          </>
        )}
        {record.categories.map((c) => (
          <span key={c} className="tag">{c}</span>
        ))}
      </div>

      <div className="panel">
        <h2>About</h2>
        <p>{record.description || "No description."}</p>
        {record.longDescription && <p className="long">{record.longDescription}</p>}
        <p className="row">
          {latest && (
            <a className="btn" href={appDownloadUrl(base, record.id, latest.version)}>
              Download APK ({formatSize(latest.size)})
            </a>
          )}
          {record.playStoreUrl && (
            <a className="btn" href={record.playStoreUrl} rel="noopener noreferrer">
              Get it on Google Play ↗
            </a>
          )}
          {record.sourceUrl && (
            <a className="btn ghost" href={record.sourceUrl} rel="noopener noreferrer">Source code ↗</a>
          )}
        </p>
      </div>

      {latest ? (
        <div className="panel">
          <h2>Install</h2>
          <p>
            Requires Android API {latest.minSdk} or newer. Android will ask you to allow installs from
            this browser or file manager. Verify both digests before installing:
          </p>
          <p style={{ marginBottom: 6 }}><b>APK SHA-256</b></p>
          <div className="install">{latest.hash}</div>
          <p style={{ marginBottom: 6, marginTop: 14 }}><b>Signing certificate SHA-256</b></p>
          <div className="install">{latest.certificateSha256 || record.certificateSha256 || "Not available for this legacy release"}</div>
          <p style={{ color: "var(--muted)" }}>
            Gratux Play and Gratux Pro use the same application id and cannot be installed side by side.
            Their distribution signatures can also differ. Back up your workspace first; if Android rejects
            an update, uninstall the other edition before installing this APK. Uninstalling erases app-private
            files, installed Linux packages, settings and credentials.
          </p>
        </div>
      ) : (
        <div className="panel">
          <h2>Install</h2>
          <p>
            This is the Play Store edition. Install and update it through Google Play so Android can
            verify the package and deliver updates.
          </p>
          <p>
            <a className="btn" href={record.playStoreUrl} rel="noopener noreferrer">
              Get it on Google Play ↗
            </a>
          </p>
          <p style={{ color: "var(--muted)" }}>
            The Play edition and Gratux Pro use the same application id and cannot be installed side by
            side. Back up your workspace before switching editions; uninstalling erases app-private files,
            installed Linux packages, settings and credentials.
          </p>
        </div>
      )}

      {releases.length > 0 && (
        <div className="panel">
          <h2>Versions</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Version</th><th>Code</th><th>Date</th><th>Size</th><th>Notes</th></tr>
              </thead>
              <tbody>
                {releases.map((r) => (
                  <tr key={r.version}>
                    <td><a href={appDownloadUrl(base, record.id, r.version)}>{r.version}</a><div className="mono" style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{r.hash}</div></td>
                    <td>{r.versionCode}</td>
                    <td>{r.date}</td>
                    <td>{formatSize(r.size)}</td>
                    <td>{r.notes || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {record.license && (
        <p style={{ color: "var(--muted)" }}>License: {record.license}</p>
      )}

      <footer style={{ marginTop: 32 }}>
        <Link href="/apps">All apps</Link> · <Link href="/privacy">Privacy</Link>
      </footer>
    </main>
  );
}
