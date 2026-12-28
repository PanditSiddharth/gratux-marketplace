import { RELEASES, type Release } from "@/lib/releases";
import { getApp } from "@/lib/store";

/** Releases from lib/releases.ts plus those saved in the admin panel (which win), newest first. */
export async function getPlayReleases(): Promise<Release[]> {
  const app = await getApp("gratux").catch(() => null);
  const byCode = new Map(RELEASES.map((r) => [r.versionCode, r]));
  for (const { version, versionCode, date, notes } of app?.playHistory ?? []) {
    const features = notes.split("\n").map((line) => line.replace(/^\s*[•*-]\s*/, "").trim()).filter(Boolean);
    const known = byCode.get(versionCode);
    // Saving without notes keeps the text already written for that build.
    byCode.set(versionCode, {
      version,
      versionCode,
      date,
      features: features.length ? features : (known?.features ?? []),
      fixes: features.length ? undefined : known?.fixes,
    });
  }
  return [...byCode.values()].sort((a, b) => b.versionCode - a.versionCode);
}
