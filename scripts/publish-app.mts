/**
 * Verify and publish an Android APK without sending its bytes through Vercel.
 *
 * Usage:
 *   npm run publish:app -- --apk ../gratux-pro/app/build/outputs/apk/release/app-release.apk
 *   npm run publish:app -- --apk path/to/app.apk --dry-run
 *   npm run publish:app -- --apk path/to/app.apk --required   (force update: older builds stop working)
 *
 * aapt and apksigner are located through --android-sdk, ANDROID_HOME,
 * ANDROID_SDK_ROOT, or the Android project's local.properties.
 */
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { inspectApkContainer } from "../lib/apk.ts";
import { MAX_APK_BYTES, publishAppApk, type AndroidApkDetails } from "../lib/app-publish.ts";
import { disconnectMongo } from "../lib/db.ts";

const exec = promisify(execFile);
const here = dirname(fileURLToPath(import.meta.url));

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

function sdkFromNearbyProject(apkPath: string): string {
  let directory = dirname(apkPath);
  for (let depth = 0; depth < 9; depth++) {
    const properties = join(directory, "local.properties");
    if (existsSync(properties)) {
      const match = /^sdk\.dir=(.+)$/m.exec(readFileSync(properties, "utf8"));
      if (match) return match[1].trim().replace(/\\\\/g, "\\").replace(/\\:/g, ":");
    }
    const parent = dirname(directory);
    if (parent === directory) break;
    directory = parent;
  }
  return "";
}

function androidTool(apkPath: string, name: "aapt" | "apksigner"): string {
  const explicit = argValue(`--${name}`);
  if (explicit) return resolve(explicit);
  const sdk = argValue("--android-sdk") || process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || sdkFromNearbyProject(apkPath);
  if (!sdk) throw new Error(`Cannot locate ${name}. Set ANDROID_HOME or pass --${name}.`);
  const buildTools = join(sdk, "build-tools");
  const versions = readdirSync(buildTools, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  const suffix = process.platform === "win32" ? ".bat" : "";
  for (const version of versions) {
    const candidate = join(buildTools, version, `${name}${suffix}`);
    if (existsSync(candidate)) return candidate;
  }
  throw new Error(`${name} was not found under ${buildTools}`);
}

async function output(tool: string, args: string[]): Promise<string> {
  try {
    const { stdout, stderr } = await exec(tool, args, { maxBuffer: 8 * 1024 * 1024 });
    return `${stdout}\n${stderr}`;
  } catch (error) {
    const detail = error && typeof error === "object" && "stderr" in error ? String(error.stderr) : "";
    throw new Error(`${tool} failed${detail ? `: ${detail.trim()}` : ""}`, { cause: error });
  }
}

function requiredMatch(text: string, expression: RegExp, label: string): string {
  const value = expression.exec(text)?.[1];
  if (!value) throw new Error(`aapt did not report ${label}`);
  return value;
}

async function inspectAndroidApk(apkPath: string, bytes: Uint8Array): Promise<AndroidApkDetails> {
  const badging = await output(androidTool(apkPath, "aapt"), ["dump", "badging", apkPath]);
  const signature = await output(androidTool(apkPath, "apksigner"), ["verify", "--verbose", "--print-certs", apkPath]);
  if (!/Verified using v[1-4](?:\.\d+)? scheme[^\n]*: true/.test(signature)) {
    throw new Error("apksigner did not verify an APK signature scheme");
  }
  const certificateSha256 = requiredMatch(
    signature,
    /Signer #1 certificate SHA-256 digest:\s*([a-f0-9]{64})/i,
    "signing certificate",
  ).toLowerCase();
  const container = inspectApkContainer(bytes);
  const minSdk = Number(requiredMatch(badging, /^sdkVersion:'([^']+)'/m, "minSdk"));
  return {
    packageId: requiredMatch(badging, /^package: name='([^']+)'/m, "package id"),
    version: requiredMatch(badging, / versionName='([^']+)'/, "versionName"),
    versionCode: Number(requiredMatch(badging, / versionCode='(\d+)'/, "versionCode")),
    minSdk,
    targetSdk: Number(requiredMatch(badging, /^targetSdkVersion:'([^']+)'/m, "targetSdk")),
    abis: container.abis,
    certificateSha256,
  };
}

loadDotEnv();
const dryRun = process.argv.includes("--dry-run");
const defaultApk = resolve(here, "../../gratux-pro/app/build/outputs/apk/release/app-release.apk");
const apkPath = resolve(argValue("--apk") || process.env.GRATUX_PRO_APK || defaultApk);

async function main() {
  const info = await stat(apkPath);
  if (!info.isFile() || info.size === 0 || info.size > MAX_APK_BYTES) {
    throw new Error(`APK is empty or larger than ${MAX_APK_BYTES / 1024 / 1024} MB: ${apkPath}`);
  }
  const bytes = new Uint8Array(await readFile(apkPath));
  const details = await inspectAndroidApk(apkPath, bytes);
  const hash = `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
  const summary = {
    apk: apkPath,
    id: argValue("--id") || "gratux-pro",
    ...details,
    size: bytes.byteLength,
    hash,
  };
  console.log(JSON.stringify(summary, null, 2));
  if (dryRun) {
    console.log("Dry run: signature and APK structure verified; nothing was uploaded.");
    return;
  }

  const required = process.argv.includes("--required") || process.env.GRATUX_PRO_REQUIRED === "1";
  const result = await publishAppApk(bytes, details, {
    id: summary.id,
    notes: argValue("--notes") || "Unrestricted Gratux Pro release.",
    publish: !process.argv.includes("--draft"),
    required,
    name: argValue("--name") || "Gratux Pro",
    publisher: argValue("--publisher") || "Gratux",
    description: argValue("--description") ||
      "The unrestricted Gratux mobile IDE with a real Linux userland, editor, terminal, extensions and AI.",
    longDescription: argValue("--long-description") ||
      "Gratux Pro combines a VS Code-inspired editor and file explorer with a real Termux-compatible Linux environment. Install languages and packages, use the terminal, extensions, Git, language servers and AI providers on your Android device.\n\nThis website edition targets API 28 so its Linux binaries can execute from app-private storage. It is distributed outside Google Play; the separate Play edition uses a restricted linker-launch model.",
    license: argValue("--license") || "",
    // The unrestricted Pro source is private; pass --source-url only when a
    // public source repository exists for the build being published.
    sourceUrl: argValue("--source-url") || "",
    playStoreUrl: argValue("--play-store-url") || "",
    categories: argValue("--categories") || "Development, IDE, Terminal, Productivity",
    icon: argValue("--icon") || "",
  });
  console.log(
    `${result.unchanged ? "Already published" : result.created ? "Published" : "Added release"}: ` +
      `${result.record.name} ${result.release.version} (${result.release.versionCode})` +
      `${required && !result.unchanged ? " [REQUIRED: force update]" : ""}`,
  );
  console.log(`APK: ${result.release.blobUrl}`);
  console.log(`Listing: ${(process.env.SITE_URL || "https://gratux.studic.in").replace(/\/+$/, "")}/apps/${result.record.id}`);
}

try {
  await main();
} finally {
  await disconnectMongo().catch(() => undefined);
}
