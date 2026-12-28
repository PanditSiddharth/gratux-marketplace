export type ExtensionKind = "typescript" | "javascript" | "declarative";

/** One uploaded .gxpkg (.gxp) release, as stored by the marketplace. */
export interface ReleaseRecord {
  version: string;
  /** "sha256:<hex>" of the exact package bytes (what the app verifies). */
  hash: string;
  size: number;
  /** Public Cloudflare R2 URL, or "local:<path>" in development. */
  blobUrl: string;
  /** YYYY-MM-DD */
  date: string;
  notes: string;
  permissions: string[];
  /** engines.gratux from the manifest, or "*". */
  sdk: string;
  type: ExtensionKind;
  yanked: boolean;
  /** Legacy releases without a channel are treated as production. */
  channel?: "production" | "test";
  /** ISO timestamp; test releases expire 24 hours after upload. */
  expiresAt?: string;
}

export interface ExtensionRecord {
  id: string;
  publisher: string;
  name: string;
  description: string;
  longDescription: string;
  categories: string[];
  icon: string;
  repository: string;
  verified: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  releases: ReleaseRecord[];
}

export type SubmissionStatus = "pending" | "approved" | "rejected";

/** One package submitted by a user and waiting for admin review. */
export interface SubmissionRecord {
  id: string;
  status: SubmissionStatus;
  createdAt: string;
  updatedAt: string;
  reviewedAt: string;
  reviewNote: string;
  submittedBy: string;
  contact: string;
  notes: string;
  packageId: string;
  packageVersion: string;
  publisher: string;
  name: string;
  description: string;
  longDescription: string;
  categories: string[];
  icon: string;
  repository: string;
  hash: string;
  size: number;
  type: ExtensionKind;
  sdk: string;
  permissions: string[];
  fileCount: number;
  warnings: string[];
  /** R2 URL or "local:<path>" while the submission is pending. */
  packageRef: string;
  /** Set after approval. */
  extensionId: string;
  releaseVersion: string;
}

/** Shape read by the app's LocalAssetRegistryProvider.parse. */
export interface RegistryRelease {
  version: string;
  package: string;
  hash: string;
  notes: string;
  date: string;
}

export interface RegistryEntry {
  id: string;
  name: string;
  description: string;
  version: string;
  publisher: string;
  type: ExtensionKind;
  sdk: string;
  categories: string[];
  permissions: string[];
  icon: string;
  verified: boolean;
  downloads: number;
  releases: RegistryRelease[];
  longDescription: string;
  repository: string;
}

/** One APK release of a Gratux app edition (not an extension). */
export interface AppRelease {
  version: string;
  versionCode: number;
  /** "sha256:<hex>" of the exact APK bytes. */
  hash: string;
  size: number;
  /** Public Cloudflare R2 URL, or "local:<path>" in development. */
  blobUrl: string;
  /** SHA-256 of the APK signing certificate, without colons. */
  certificateSha256: string;
  /** YYYY-MM-DD */
  date: string;
  notes: string;
  minSdk: number;
  targetSdk: number;
  abis: string[];
  yanked: boolean;
  /**
   * Mandatory update. Installed builds with a lower versionCode than the newest
   * required release must update before the app runs again (Gratux Pro enforces this).
   */
  required?: boolean;
}

export interface AppRecord {
  /** Listing id, e.g. "gratux-pro". */
  id: string;
  name: string;
  publisher: string;
  description: string;
  longDescription: string;
  /** Android application id, e.g. "com.gratux". */
  packageId: string;
  /** All releases must be signed by this certificate (lowercase hex). */
  certificateSha256: string;
  license: string;
  sourceUrl: string;
  /** Version live on Google Play, for the in-app update prompt. */
  playUpdate?: { version: string; versionCode: number; minVersionCode: number; notes: string };
  /** Play releases saved in the admin panel; shown on /updates, one note per line. */
  playHistory?: { version: string; versionCode: number; date: string; notes: string }[];
  /** Google Play listing URL for store-distributed editions; empty for APK-only. */
  playStoreUrl: string;
  categories: string[];
  icon: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  releases: AppRelease[];
}
