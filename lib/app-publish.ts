import { createHash } from "node:crypto";
import { ANDROID_ABIS } from "./apk.ts";
import { needsR2Migration, removePackage, storeAppApk } from "./blob.ts";
import { HttpError } from "./errors.ts";
import { isValidVersion, normalizeCategories } from "./gratux.ts";
import { getApp, saveApp } from "./store.ts";
import type { AppRecord, AppRelease } from "./types.ts";

export const MAX_APK_BYTES = 512 * 1024 * 1024;

/** Metadata must come from aapt/apksigner, not from user-editable form fields. */
export interface AndroidApkDetails {
  packageId: string;
  version: string;
  versionCode: number;
  minSdk: number;
  targetSdk: number;
  abis: string[];
  certificateSha256: string;
}

export interface PublishAppOptions {
  id: string;
  notes?: string;
  publish?: boolean;
  /** Force update: builds older than this release stop working until updated. */
  required?: boolean;
  name?: string;
  publisher?: string;
  description?: string;
  longDescription?: string;
  license?: string;
  sourceUrl?: string;
  playStoreUrl?: string;
  categories?: unknown;
  icon?: string;
}

const text = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

function validHttpUrl(value: string, label: string): string {
  if (!value) return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error();
    return url.toString();
  } catch {
    throw new HttpError(422, `${label} must be an http(s) URL`);
  }
}

function validIcon(value: string): string {
  if (!value || /^data:image\/(?:png|gif|jpeg|webp|svg\+xml);/i.test(value)) return value;
  return validHttpUrl(value, "Icon");
}

function validateDetails(details: AndroidApkDetails): AndroidApkDetails {
  if (!/^[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z0-9_]+)+$/.test(details.packageId)) {
    throw new HttpError(422, `Invalid Android application id '${details.packageId}'`);
  }
  if (!isValidVersion(details.version)) {
    throw new HttpError(422, `Version name '${details.version}' must be semver (for example 0.1.5)`);
  }
  for (const [label, value, minimum] of [
    ["versionCode", details.versionCode, 1],
    ["minSdk", details.minSdk, 1],
    ["targetSdk", details.targetSdk, 1],
  ] as const) {
    if (!Number.isSafeInteger(value) || value < minimum || value > 2_100_000_000) {
      throw new HttpError(422, `${label} must be a positive Android integer`);
    }
  }
  const certificateSha256 = details.certificateSha256.toLowerCase().replace(/:/g, "");
  if (!/^[a-f0-9]{64}$/.test(certificateSha256)) {
    throw new HttpError(422, "apksigner did not report a valid signing-certificate SHA-256");
  }
  const abis = [...new Set(details.abis)];
  if (abis.some((abi) => !(ANDROID_ABIS as readonly string[]).includes(abi))) {
    throw new HttpError(422, "APK contains an unsupported native ABI");
  }
  return { ...details, certificateSha256, abis: ANDROID_ABIS.filter((abi) => abis.includes(abi)) };
}

/**
 * Store an APK and its public listing. A version is immutable: retrying the
 * exact same upload is safe, but replacing its bytes or Android metadata is not.
 */
export async function publishAppApk(
  input: Uint8Array,
  rawDetails: AndroidApkDetails,
  options: PublishAppOptions,
) {
  const bytes = new Uint8Array(input);
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_APK_BYTES) {
    throw new HttpError(413, `APK must be between 1 byte and ${MAX_APK_BYTES / 1024 / 1024} MB`);
  }
  const id = text(options.id, 64);
  if (!/^[a-z0-9][a-z0-9-]{1,63}$/.test(id)) {
    throw new HttpError(422, "App listing id must use lowercase letters, numbers and dashes");
  }
  const details = validateDetails(rawDetails);
  const hash = `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
  const existing = await getApp(id);

  if (existing) {
    if (existing.packageId !== details.packageId) {
      throw new HttpError(409, `Application id mismatch: ${id} distributes '${existing.packageId}', not '${details.packageId}'`);
    }
    const expectedSigner = existing.certificateSha256 || existing.releases.find((r) => r.certificateSha256)?.certificateSha256;
    if (expectedSigner && expectedSigner !== details.certificateSha256) {
      throw new HttpError(409, "Signing certificate mismatch. Future releases must use the original app signing key.");
    }
    const duplicateCode = existing.releases.find((r) => r.versionCode === details.versionCode && r.version !== details.version);
    if (duplicateCode) {
      throw new HttpError(409, `versionCode ${details.versionCode} is already used by ${duplicateCode.version}`);
    }
  }

  const sameVersion = existing?.releases.find((r) => r.version === details.version);
  if (sameVersion) {
    if (
      sameVersion.hash !== hash ||
      sameVersion.size !== bytes.byteLength ||
      sameVersion.versionCode !== details.versionCode ||
      sameVersion.minSdk !== details.minSdk ||
      sameVersion.targetSdk !== details.targetSdk
    ) {
      throw new HttpError(409, `Version ${details.version} already exists with different APK metadata. Bump versionName and versionCode.`);
    }
    if (!needsR2Migration(sameVersion.blobUrl)) {
      return { record: existing!, release: sameVersion, created: false, unchanged: true };
    }
  } else if (existing && existing.releases.some((r) => r.versionCode >= details.versionCode)) {
    throw new HttpError(409, "A new APK must have a versionCode higher than every existing release");
  }

  const blobUrl = await storeAppApk(id, details.version, bytes);
  const now = new Date().toISOString();
  const release: AppRelease = sameVersion ?? {
    version: details.version,
    versionCode: details.versionCode,
    hash,
    size: bytes.byteLength,
    blobUrl,
    certificateSha256: details.certificateSha256,
    date: now.slice(0, 10),
    notes: text(options.notes, 2000),
    minSdk: details.minSdk,
    targetSdk: details.targetSdk,
    abis: details.abis,
    yanked: false,
    required: options.required === true,
  };
  if (sameVersion) {
    release.blobUrl = blobUrl;
    release.certificateSha256 = details.certificateSha256;
  }

  let record: AppRecord;
  if (existing) {
    record = {
      ...existing,
      certificateSha256: details.certificateSha256,
      releases: sameVersion
        ? existing.releases.map((item) => (item.version === release.version ? release : item))
        : [...existing.releases, release],
      updatedAt: now,
    };
  } else {
    record = {
      id,
      name: text(options.name || "Gratux Pro", 120),
      publisher: text(options.publisher || "Gratux", 120),
      description: text(options.description, 500),
      longDescription: text(options.longDescription, 20000),
      packageId: details.packageId,
      certificateSha256: details.certificateSha256,
      license: text(options.license, 120),
      sourceUrl: validHttpUrl(text(options.sourceUrl, 500), "Source URL"),
      playStoreUrl: validHttpUrl(text(options.playStoreUrl, 500), "Play Store URL"),
      categories: normalizeCategories(options.categories),
      icon: validIcon(text(options.icon, 2000)),
      published: options.publish !== false,
      createdAt: now,
      updatedAt: now,
      releases: [release],
    };
  }

  try {
    await saveApp(record);
  } catch (error) {
    await removePackage(blobUrl).catch(() => undefined);
    throw error;
  }
  return { record, release, created: !existing, unchanged: false };
}
