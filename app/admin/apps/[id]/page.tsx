import Link from "next/link";
import { notFound } from "next/navigation";
import { AppEditor } from "@/components/admin/AppEditor";
import { AppReleaseActions } from "@/components/admin/AppReleaseActions";
import { ForceUpdatePanel } from "@/components/admin/ForceUpdatePanel";
import { PublishApkPanel } from "@/components/admin/PublishApkPanel";
import { PlayUpdatePanel } from "@/components/admin/PlayUpdatePanel";
import { requiredVersionCode } from "@/lib/edition";
import { activeAppReleases } from "@/lib/registry";
import { getApp, getAppDownloads } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Manage app" };

const categories = ["Development", "IDE", "Terminal", "Productivity", "Tools", "AI"];
const formatSize = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export default async function AdminAppPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const record = await getApp(decodeURIComponent(id)).catch(() => null);
  if (!record) notFound();
  const downloads = (await getAppDownloads([record.id]).catch((): Record<string, number> => ({})))[record.id] ?? 0;
  const releases = [...record.releases].sort((a, b) => b.versionCode - a.versionCode);
  const minRequired = requiredVersionCode(record);
  const newest = activeAppReleases(record)[0];
  const requiredVersions = releases.filter((r) => r.required && !r.yanked).map((r) => r.version);

  return (
    <main className="container page">
      <p><Link href="/admin">← Admin</Link></p>
      <div className="row" style={{ marginBottom: 16 }}>
        <h1 style={{ margin: 0 }}>{record.name}</h1>
        <span className="mono" style={{ color: "var(--muted)" }}>{record.id}</span>
        {record.published && activeAppReleases(record).length > 0 && (
          <Link href={`/apps/${encodeURIComponent(record.id)}`}>View public page ↗</Link>
        )}
      </div>
      <p style={{ color: "var(--muted)" }}>
        <span className="mono">{record.packageId}</span> · {downloads.toLocaleString("en-US")} downloads.
        Android package id and signing certificate cannot be edited.
      </p>

      <ForceUpdatePanel
        id={record.id}
        latest={newest ? { version: newest.version, versionCode: newest.versionCode } : undefined}
        minRequired={minRequired}
        requiredVersions={requiredVersions}
      />

      <AppEditor
        id={record.id}
        categorySuggestions={categories}
        initial={{
          name: record.name,
          publisher: record.publisher,
          description: record.description,
          longDescription: record.longDescription,
          categories: record.categories,
          icon: record.icon,
          sourceUrl: record.sourceUrl,
          playStoreUrl: record.playStoreUrl,
          license: record.license,
          published: record.published,
        }}
      />

      {record.id === "gratux" && <PlayUpdatePanel id={record.id} initial={record.playUpdate} />}

      <PublishApkPanel id={record.id} />

      <div className="panel">
        <h2>Terminal se publish (optional)</h2>
        <p style={{ color: "var(--muted)" }}>
          Gratux Pro ke liye ek command build + publish karta hai. Force update iska hissa nahi hai; release ko
          neeche table me Required mark karo ya upar upload form me checkbox lagao.
        </p>
        <div className="install">bash probuilder/publish-pro.sh &quot;What changed&quot;</div>
        <p style={{ color: "var(--muted)" }}>
          Kisi aur APK ke liye (<code>aapt</code> aur <code>apksigner</code> se verify, R2 par direct upload, badli hui
          signing key ya duplicate version reject):
        </p>
        <div className="install">npm run publish:app -- --apk /path/to/{record.id}.apk --id {record.id} --notes &quot;What changed&quot;</div>
      </div>

      <div className="panel">
        <h2>Releases</h2>
        <p style={{ color: "var(--muted)" }}>
          Installed apps check <code>/api/v1/apps/{record.id}/update</code> once at start (when online) and offer the
          newest release. A release marked <b>Required</b> is mandatory: builds older than it will not run until
          updated.{" "}
          {minRequired > 0
            ? <>Currently builds below versionCode <b>{minRequired}</b> are blocked.</>
            : <>No release is required right now.</>}
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Version</th><th>Code</th><th>Android API</th><th>Size / ABI</th><th>SHA-256</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {releases.map((release) => (
                <tr key={release.version}>
                  <td>
                    <b>{release.version}</b>{" "}
                    {release.yanked && <span className="tag danger">Yanked</span>}{" "}
                    {release.required && <span className="tag danger">Required</span>}
                    <div style={{ color: "var(--muted)" }}>{release.date}</div>
                    {release.notes && <div style={{ color: "var(--muted)" }}>{release.notes}</div>}
                  </td>
                  <td>{release.versionCode}</td>
                  <td>min {release.minSdk}<br />target {release.targetSdk}</td>
                  <td>{formatSize(release.size)}<br />{release.abis.length ? release.abis.join(", ") : "Universal"}</td>
                  <td className="mono" style={{ wordBreak: "break-all", maxWidth: 180 }}>
                    {release.hash}
                    {release.certificateSha256 && <div style={{ color: "var(--muted)" }}>cert: {release.certificateSha256}</div>}
                  </td>
                  <td>
                    <AppReleaseActions
                      id={record.id}
                      version={release.version}
                      yanked={release.yanked}
                      notes={release.notes}
                      required={Boolean(release.required)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
