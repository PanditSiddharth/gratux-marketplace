import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExtensionIcon } from "@/components/ExtensionIcon";
import { isProEntry } from "@/lib/edition";
import { permissionIsDangerous, permissionLabel, permissionSpec } from "@/lib/gratux";
import { activeReleases, packageUrl, siteUrl } from "@/lib/registry";
import { getDownloads, getExtension } from "@/lib/store";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ channel?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const record = await getExtension(decodeURIComponent(id)).catch(() => null);
  const latest = record ? activeReleases(record)[0] : undefined;
  // Pro-only extensions are not part of the public Gratux listing: no title or description either.
  if (!record?.published || (latest && isProEntry(latest))) return { title: "Extension" };
  return { title: record.name, description: record.description };
}

const formatSize = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

export default async function ExtensionPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { channel } = await searchParams;
  const testMode = channel === "test";
  const record = await getExtension(decodeURIComponent(id)).catch(() => null);
  if (!record || (!record.published && !testMode)) notFound();
  const now = Date.now();
  const releases = testMode
    ? record.releases.filter((r) => r.channel === "test" && !!r.expiresAt && Date.parse(r.expiresAt) > now && !r.yanked).sort((a, b) => b.date.localeCompare(a.date))
    : activeReleases(record);
  const latest = releases[0];
  if (!latest) notFound();
  // Gratux Pro only: the public page behaves as if the extension did not exist. Temporary test builds
  // stay reachable through their tester link (the test link below is made for Gratux Pro).
  const proOnly = isProEntry(latest);
  if (proOnly && !testMode) notFound();
  const edition = proOnly ? "pro" : "gratux";
  const downloads = (await getDownloads([record.id]))[record.id] ?? 0;
  const base = siteUrl();

  return (
    <main className="container page">
      <p><Link href="/">← All extensions</Link></p>
      {testMode && <div className="notice error" style={{ marginBottom: 18 }}><b>NOT FOR PUBLIC USE — TEST BUILD</b><p>This temporary build is shared for testing only. It is not an approved public Marketplace release.</p><p>It expires 24 hours after upload. Downloads stop at expiry; scheduled cleanup then removes the package.</p><p>Expires: {latest.expiresAt ? new Date(latest.expiresAt).toLocaleString() : "24 hours after upload"}.</p><p><Link href={`/extensions/${encodeURIComponent(record.id)}`}>Open production listing</Link></p></div>}

      <div className="row" style={{ gap: 16, marginBottom: 18 }}>
        <ExtensionIcon name={record.name} icon={record.icon} big />
        <div>
          <h1 style={{ margin: 0 }}>{record.name}</h1>
          <div className="row" style={{ color: "var(--muted)" }}>
            <span className="mono">{record.id}</span>
            <span>·</span>
            <span>{record.publisher}</span>
            {record.verified && <span className="tag ok">Verified</span>}
            {proOnly && <span className="tag warn">Gratux Pro only</span>}
          </div>
        </div>
      </div>

      <div className="row" style={{ marginBottom: 18 }}>
        <span className="tag">v{latest.version}</span>
        <span className="tag">{latest.type}</span>
        <span className="tag">SDK {latest.sdk}</span>
        <span className="tag">{downloads.toLocaleString("en-US")} downloads</span>
        {record.categories.map((c) => (
          <span key={c} className="tag">{c}</span>
        ))}
      </div>

      <div className="panel">
        <h2>About</h2>
        <p>{record.description || "No description."}</p>
        {record.longDescription && <p className="long">{record.longDescription}</p>}
        {record.repository && <p><a href={record.repository} rel="noopener noreferrer">Source repository ↗</a></p>}
      </div>

      <div className="panel">
        <h2>Permissions</h2>
        {latest.permissions.length === 0 ? (
          <p style={{ margin: 0, color: "var(--muted)" }}>This extension requests no permissions.</p>
        ) : (
          latest.permissions.map((p) => (
            <div key={p} className="perm">
              <span className={permissionIsDangerous(p) ? "tag warn" : "tag"}>{permissionIsDangerous(p) ? "Sensitive" : "Standard"}</span>
              <div>
                <b>{permissionLabel(p)}</b> <span className="mono" style={{ color: "var(--muted)" }}>{p}</span>
                <small>{permissionSpec(p)?.description}</small>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="panel">
        <h2>Install</h2>
        {testMode ? <p>This test build is not shown in the public extension catalogue. Use the tester link to review it; the package link below is temporary.</p> : <p>In Gratux open <b>Extensions</b>, find <b>{record.name}</b> and tap Install. Gratux downloads the package and checks its SHA-256 before installing:</p>}
        <div className="install">{latest.hash}</div>
        {testMode && <p><a href={packageUrl(base, record.id, latest.version, edition)}>Download test package</a></p>}
      </div>

      <div className="panel">
        <h2>Versions</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Version</th><th>Date</th><th>Size</th><th>Notes</th></tr>
            </thead>
            <tbody>
              {releases.map((r) => (
                <tr key={r.version}>
                  <td><a href={packageUrl(base, record.id, r.version, edition)}>{r.version}</a></td>
                  <td>{r.date}</td>
                  <td>{formatSize(r.size)}</td>
                  <td>{r.notes || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <footer style={{ marginTop: 32 }}>
        <Link href="/">Extensions</Link> · <Link href="/privacy">Privacy</Link>
      </footer>
    </main>
  );
}
