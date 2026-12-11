import Link from "next/link";
import { activeAppReleases } from "@/lib/registry";
import { getApp } from "@/lib/store";

function AppHead({ icon, name, line }: { icon: string; name: string; line: string }) {
  return (
    <div className="row">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={icon} alt={`${name} icon`} width={52} height={52} style={{ borderRadius: 12 }} />
      <div>
        <h3>{name}</h3>
        <span style={{ color: "var(--muted)" }}>{line}</span>
      </div>
    </div>
  );
}

/** The apps themselves, shown at the top of the front page. */
export async function FeaturedApps() {
  const [play, pro] = await Promise.all([
    getApp("gratux").catch(() => null),
    getApp("gratux-pro").catch(() => null),
  ]);
  const playUrl = play?.published ? play.playStoreUrl : "";
  const latest = pro?.published ? activeAppReleases(pro)[0] : undefined;

  return (
    <section className="grid" aria-label="Get Gratux">
      <div className="card">
        <AppHead icon="/gratux/icon-512.png" name="Gratux" line="Google Play" />
        <p className="desc">Mobile IDE with a Linux terminal, editor, extensions and AI. Android 11 and newer.</p>
        <div className="row">
          {playUrl ? (
            <a className="btn" href={playUrl} rel="noopener noreferrer">Get it on Google Play</a>
          ) : (
            <span className="tag">Coming to Google Play</span>
          )}
          {/* Jump straight to the Gratux vs Gratux Pro table, not the top of the Pro page. */}
          <Link className="btn ghost" href="/pro#compare">Compare</Link>
        </div>
      </div>
      <div className="card">
        <AppHead
          icon="/gratux-pro-icon.webp"
          name="Gratux Pro"
          line={latest ? `v${latest.version} · ${(latest.size / 1024 / 1024).toFixed(1)} MB` : "Direct APK"}
        />
        <p className="desc">Everything in Gratux, plus Android device access, Kotlin engine and Pro extensions.</p>
        <div className="row">
          <Link className="btn" href={latest ? "/apps/gratux-pro" : "/pro"}>
            {latest ? "Download APK" : "About Pro"}
          </Link>
          <Link className="btn ghost" href="/docs/cli">Commands</Link>
        </div>
      </div>
    </section>
  );
}
