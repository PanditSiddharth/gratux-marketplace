import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DownloadGate } from "@/components/DownloadGate";
import { ExtensionIcon } from "@/components/ExtensionIcon";
import { PlayProtectGuide } from "@/components/PlayProtectGuide";
import { ScreenshotGallery } from "@/components/ScreenshotGallery";
import { APP_EXTRAS } from "@/lib/appExtras";
import { activeAppReleases, appDownloadUrl, siteUrl } from "@/lib/registry";
import { getApp, getAppDownloads } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Apps whose APK needs the Play Protect steps before install. */
const STEPS_APP_IDS = new Set(["gratux-pro"]);
const STEPS_ID = "install-steps";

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
  const gated = STEPS_APP_IDS.has(record.id);
  const extras = APP_EXTRAS[record.id];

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
            <span className="tag">Target API {latest.targetSdk}</span>
            <span className="tag">{formatSize(latest.size)}</span>
            <span className="tag">{latest.abis.length ? latest.abis.join(" · ") : "Universal APK"}</span>
            <span className="tag">{downloads.toLocaleString("en-US")} downloads</span>
          </>
        ) : (
          <span className="tag ok">Google Play</span>
        )}
        {record.categories.map((c) => (
          <span key={c} className="tag">{c}</span>
        ))}
      </div>

      <div className="panel">
        <h2>About</h2>
        <p>{record.description || "No description."}</p>
        {record.longDescription && <p className="long">{record.longDescription}</p>}
        <div className="row" style={{ marginBottom: "1em" }}>
          {latest &&
            (gated ? (
              <DownloadGate
                className="btn"
                href={appDownloadUrl(base, record.id, latest.version)}
                stepsId={STEPS_ID}
              >
                Download APK ({formatSize(latest.size)})
              </DownloadGate>
            ) : (
              <a className="btn" href={appDownloadUrl(base, record.id, latest.version)}>
                Download APK ({formatSize(latest.size)})
              </a>
            ))}
          {record.playStoreUrl && (
            <a className="btn" href={record.playStoreUrl} rel="noopener noreferrer">
              Get it on Google Play ↗
            </a>
          )}
          {record.sourceUrl && (
            <a className="btn ghost" href={record.sourceUrl} rel="noopener noreferrer">Source code ↗</a>
          )}
        </div>
        {gated && latest && (
          <p className="hint" style={{ marginBottom: 0 }}>
            Download se pehle <a href={`#${STEPS_ID}`}>installation steps</a> zaroor dekh lo.
          </p>
        )}
      </div>

      {extras?.screenshots.length ? (
        <div className="panel">
          <h2>Screenshots</h2>
          <ScreenshotGallery shots={extras.screenshots} />
        </div>
      ) : null}

      {extras?.features.length ? (
        <div className="panel">
          <h2>{record.name} features</h2>
          <div
            style={{
              display: "grid",
              gap: 12,
              gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))",
            }}
          >
            {extras.features.map((f, i) => (
              <div key={f.title} className="card">
                <h3>
                  <span style={{ color: "var(--accent)" }}>{i + 1}.</span> {f.title}
                </h3>
                <p className="desc">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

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
            Gratux (com.gratux) and Gratux Pro (com.gtxpro) are separate apps and can be installed side by
            side. Each keeps its own files, packages and settings.
          </p>
        </div>
      ) : (
        <div className="panel">
          <h2>Install</h2>
          <p>
            This is the Play Store edition. Install and update it through Google Play so Android can
            verify the package and deliver updates.
          </p>
          <p style={{ color: "var(--muted)" }}>
            It can be installed side by side with Gratux Pro. Each keeps its own files and settings.
          </p>
        </div>
      )}

      {gated && latest && (
        <section id={STEPS_ID} style={{ marginTop: 20, scrollMarginTop: 16 }}>
          <h2>Installation steps</h2>
          <p style={{ color: "var(--muted)" }}>
            Ye steps follow kiye bina {record.name} install nahi hoga. Pehle Play Protect pause karo, phir app
            install karo, aur end me Play Protect wapas ON karke scan chalao.
          </p>
          <PlayProtectGuide />
        </section>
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
                    <td>
                      {gated ? (
                        <DownloadGate href={appDownloadUrl(base, record.id, r.version)} stepsId={STEPS_ID}>
                          {r.version}
                        </DownloadGate>
                      ) : (
                        <a href={appDownloadUrl(base, record.id, r.version)}>{r.version}</a>
                      )}
                      <div className="mono" style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{r.hash}</div>
                    </td>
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
