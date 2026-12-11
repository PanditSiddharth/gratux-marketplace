/**
 * One-time: move an existing marketplace listing to a new Android package id and signing key.
 *
 * Why: the "gratux-pro" listing was first published as com.gratux. Gratux Pro is now com.gtxpro with
 * its own key, and publish-app refuses a package or certificate change on purpose.
 *
 * What it does (only when you pass --apply):
 *   - sets the listing's packageId and signing certificate to the new APK's values
 *   - YANKS every old release (they belong to the old package; Android cannot update across packages)
 *     so no user is offered an APK that cannot install over their app. Files in R2 are not deleted.
 *
 * Usage (from gratux-marketplace/):
 *   node --experimental-transform-types scripts/migrate-app-package.mts --id gratux-pro --package com.gtxpro --cert <sha256>
 *   ... add --apply to really write. Without it, only shows what would change.
 *
 * The cert is printed as "certificateSha256" by publish-app when it verifies your APK.
 */
import { readFileSync } from "node:fs";
import { disconnectMongo } from "../lib/db.ts";
import { getApp, saveApp } from "../lib/store.ts";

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

function arg(name: string): string {
  const i = process.argv.indexOf(name);
  const v = i < 0 ? "" : process.argv[i + 1];
  if (!v || v.startsWith("--")) throw new Error(`${name} is required`);
  return v;
}

loadDotEnv();

async function main() {
  const id = arg("--id");
  const packageId = arg("--package");
  const cert = arg("--cert").toLowerCase().replace(/:/g, "");
  const apply = process.argv.includes("--apply");
  if (!/^[a-f0-9]{64}$/.test(cert)) throw new Error("--cert must be a 64 hex character SHA-256");
  if (!/^[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z0-9_]+)+$/.test(packageId)) throw new Error("--package is not a valid application id");

  const record = await getApp(id);
  if (!record) throw new Error(`No listing '${id}'`);

  console.log(`Listing   : ${record.name} (${record.id})`);
  console.log(`Package   : ${record.packageId}  ->  ${packageId}`);
  console.log(`Cert      : ${record.certificateSha256 || "(none)"}  ->  ${cert}`);
  const toYank = record.releases.filter((r) => !r.yanked);
  console.log(`Releases  : ${record.releases.length} total, ${toYank.length} will be yanked: ${toYank.map((r) => r.version).join(", ") || "-"}`);

  if (record.packageId === packageId && record.certificateSha256 === cert) {
    console.log("Already migrated. Nothing to do.");
    return;
  }
  if (!apply) {
    console.log("\nDry run. Add --apply to write this.");
    return;
  }

  await saveApp({
    ...record,
    packageId,
    certificateSha256: cert,
    releases: record.releases.map((r) => ({ ...r, yanked: true, required: false })),
    updatedAt: new Date().toISOString(),
  });
  console.log("\nMigrated. Now run: bash probuilder/publish-pro.sh \"your notes\"");
}

try {
  await main();
} finally {
  await disconnectMongo().catch(() => undefined);
}
