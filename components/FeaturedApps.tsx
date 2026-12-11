import Link from "next/link";
import { activeAppReleases } from "@/lib/registry";
import { getApp } from "@/lib/store";

/** The apps themselves, shown at the top of the front page. */
export async function FeaturedApps() {
  const record = await getApp("gratux-pro").catch(() => null);
  const latest = record?.published ? activeAppReleases(record)[0] : undefined;

  return (
    <section className="grid" aria-label="Get Gratux">
      <div className="card">
        <div className="row">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gratux-pro-icon.webp" alt="" width={52} height={52} style={{ borderRadius: 12 }} />
          <div>
            <h3>Gratux Pro</h3>
            <span style={{ color: "var(--muted)" }}>
              {latest ? `v${latest.version} · ${(latest.size / 1024 / 1024).toFixed(1)} MB` : "Direct APK"}
            </span>
          </div>
        </div>
        <p className="desc">The unrestricted edition: Android device access, Kotlin engine and Pro extensions.</p>
        <div className="row">
          <Link className="btn" href={latest ? "/apps/gratux-pro" : "/pro"}>
            {latest ? "Download APK" : "About Pro"}
          </Link>
          <Link className="btn ghost" href="/docs/cli">Commands</Link>
        </div>
      </div>
      <div className="card">
        <h3>All apps</h3>
        <p className="desc">Gratux from Google Play and Gratux Pro from this website. See what differs.</p>
        <div className="row">
          <Link className="btn ghost" href="/apps">Browse apps</Link>
          <Link className="btn ghost" href="/pro">Compare</Link>
        </div>
      </div>
    </section>
  );
}
