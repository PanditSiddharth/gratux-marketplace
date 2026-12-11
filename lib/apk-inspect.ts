import { execFile } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import { inspectApkContainer } from "./apk.ts";
import type { AndroidApkDetails } from "./app-publish.ts";

const exec = promisify(execFile);

/**
 * Locate aapt / apksigner: explicit env var (AAPT, APKSIGNER), then the Android
 * SDK build-tools (ANDROID_HOME / ANDROID_SDK_ROOT), then the PATH
 * (on Ubuntu/Debian: `sudo apt install aapt apksigner`).
 */
function tool(name: "aapt" | "apksigner"): string {
  const explicit = process.env[name.toUpperCase()];
  if (explicit) return explicit;
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
  if (sdk) {
    const buildTools = join(sdk, "build-tools");
    if (existsSync(buildTools)) {
      const versions = readdirSync(buildTools, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
      for (const version of versions) {
        const candidate = join(buildTools, version, name);
        if (existsSync(candidate)) return candidate;
      }
    }
  }
  return name;
}

async function run(file: string, args: string[]): Promise<string> {
  try {
    const { stdout, stderr } = await exec(file, args, { maxBuffer: 8 * 1024 * 1024 });
    return `${stdout}\n${stderr}`;
  } catch (error) {
    const e = error as { code?: string; stderr?: string };
    if (e.code === "ENOENT") {
      throw new Error(
        `'${file}' server par nahi mila. Install karo: sudo apt install aapt apksigner ` +
          `(ya env me ${file.toUpperCase()} / ANDROID_HOME set karo).`,
      );
    }
    throw new Error(`${file} failed${e.stderr ? `: ${String(e.stderr).trim()}` : ""}`, { cause: error });
  }
}

function required(text: string, expression: RegExp, label: string): string {
  const value = expression.exec(text)?.[1];
  if (!value) throw new Error(`aapt did not report ${label}`);
  return value;
}

/** Same checks as scripts/publish-app.mts, usable from server routes. */
export async function inspectAndroidApk(apkPath: string, bytes: Uint8Array): Promise<AndroidApkDetails> {
  const badging = await run(tool("aapt"), ["dump", "badging", apkPath]);
  const signature = await run(tool("apksigner"), ["verify", "--verbose", "--print-certs", apkPath]);
  if (!/Verified using v[1-4](?:\.\d+)? scheme[^\n]*: true/.test(signature)) {
    throw new Error("apksigner did not verify an APK signature scheme");
  }
  const certificateSha256 = required(
    signature,
    /Signer #1 certificate SHA-256 digest:\s*([a-f0-9]{64})/i,
    "signing certificate",
  ).toLowerCase();
  const container = inspectApkContainer(bytes);
  return {
    packageId: required(badging, /^package: name='([^']+)'/m, "package id"),
    version: required(badging, / versionName='([^']+)'/, "versionName"),
    versionCode: Number(required(badging, / versionCode='(\d+)'/, "versionCode")),
    minSdk: Number(required(badging, /^sdkVersion:'([^']+)'/m, "minSdk")),
    targetSdk: Number(required(badging, /^targetSdkVersion:'([^']+)'/m, "targetSdk")),
    abis: container.abis,
    certificateSha256,
  };
}
