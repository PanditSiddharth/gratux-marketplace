/**
 * Create or update a store-only app listing (for example the Google Play
 * edition) without uploading an APK.
 *
 * Usage:
 *   npm run publish:store-app -- \
 *     --id gratux \
 *     --name "Gratux" \
 *     --play-store-url "https://play.google.com/store/apps/details?id=com.gratux" \
 *     --icon "https://gratux.studic.in/gratux/icon-512.png"
 *
 * Existing releases are preserved. Use this also to update listing fields on
 * an APK-backed app (for example changing its license or icon).
 * com.gratux is proprietary: it is always saved without a source link.
 */
import { readFileSync } from "node:fs";
import { disconnectMongo } from "../lib/db.ts";
import { getApp, saveApp } from "../lib/store.ts";
import type { AppRecord } from "../lib/types.ts";

function loadDotEnv(): void {
  for (const file of [".env.local", ".env"]) {
    let contents: string;
    try {
      contents = readFileSync(file, "utf8");
    } catch {
      continue;
    }
    for (const raw of contents.split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith("#")) continue;
      const equals = line.indexOf("=");
      if (equals <= 0) continue;
      const key = line.slice(0, equals).trim();
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || process.env[key] !== undefined) continue;
      let value = line.slice(equals + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  }
}

function argValue(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  if (index < 0) return undefined;
  const value = process.argv[index + 1];
  if (!value || value.startsWith("--")) throw new Error(`${name} needs a value`);
  return value;
}

const text = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

function httpUrl(value: string, label: string): string {
  if (!value) return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error();
    return url.toString();
  } catch {
    throw new Error(`${label} must be an http(s) URL`);
  }
}

function categories(value: string | undefined): string[] {
  return [...new Set((value || "Development, IDE, Terminal, Productivity")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean))]
    .slice(0, 8);
}

async function main() {
  const id = text(argValue("--id") || "gratux", 64);
  if (!/^[a-z0-9][a-z0-9-]{1,63}$/.test(id)) {
    throw new Error("--id must use lowercase letters, numbers and dashes");
  }
  const requestedPlayStoreUrl = httpUrl(argValue("--play-store-url") || "", "Play Store URL");
  const existing = await getApp(id);
  if (!existing && !requestedPlayStoreUrl) {
    throw new Error("--play-store-url is required for a new store-only listing");
  }
  const playStoreUrl = requestedPlayStoreUrl || existing?.playStoreUrl || "";
  const now = new Date().toISOString();
  const record: AppRecord = existing
    ? {
        ...existing,
        name: text(argValue("--name"), 120) || existing.name,
        publisher: text(argValue("--publisher"), 120) || existing.publisher,
        description: text(argValue("--description"), 500) || existing.description,
        longDescription: text(argValue("--long-description"), 20000) || existing.longDescription,
        packageId: text(argValue("--package-id"), 200) || existing.packageId,
        license: text(argValue("--license"), 120) || existing.license,
        sourceUrl: httpUrl(argValue("--source-url") || "", "Source URL") || existing.sourceUrl,
        playStoreUrl,
        categories: argValue("--categories") ? categories(argValue("--categories")) : existing.categories,
        icon: httpUrl(argValue("--icon") || "", "Icon") || existing.icon,
        published: process.argv.includes("--draft") ? false : true,
        updatedAt: now,
      }
    : {
        id,
        name: text(argValue("--name") || "Gratux", 120),
        publisher: text(argValue("--publisher") || "Gratux", 120),
        description: text(
          argValue("--description") ||
            "The safe, Play Store edition of the Gratux mobile IDE with a Linux terminal, editor, extensions and AI.",
          500,
        ),
        longDescription: text(
          argValue("--long-description") ||
            "Gratux is a mobile IDE with a real Linux terminal, code editor, file explorer, extensions and AI. This Play edition targets Android API 37, runs on Android 11 and newer, and uses the system linker model required by Google Play. Install and update it through Google Play.",
          20000,
        ),
        packageId: text(argValue("--package-id") || "com.gratux", 200),
        certificateSha256: text(argValue("--certificate-sha256") || "", 64).toLowerCase().replace(/:/g, ""),
        license: text(argValue("--license") || "Proprietary", 120),
        sourceUrl: httpUrl(argValue("--source-url") || "", "Source URL"),
        playStoreUrl,
        categories: categories(argValue("--categories")),
        icon: httpUrl(argValue("--icon") || "https://gratux.studic.in/gratux/icon-512.png", "Icon"),
        published: !process.argv.includes("--draft"),
        createdAt: now,
        updatedAt: now,
        releases: [],
      };

  if (record.packageId === "com.gratux") {
    record.license = "Proprietary";
    record.sourceUrl = "";
  }

  await saveApp(record);
  console.log(`${existing ? "Updated" : "Created"} store listing: ${record.name} (${record.id})`);
  console.log(`Play Store: ${record.playStoreUrl}`);
  console.log(`Listing: ${(process.env.SITE_URL || "https://gratux.studic.in").replace(/\/+$/, "")}/apps/${record.id}`);
}

loadDotEnv();
try {
  await main();
} finally {
  await disconnectMongo().catch(() => undefined);
}
