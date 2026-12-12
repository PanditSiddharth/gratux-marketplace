import { promises as fs } from "node:fs";
import path from "node:path";
import { DeleteObjectCommand, GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * Package storage.
 *
 * Cloudflare R2 (S3 API) holds the .gxpkg files. Downloads go through the marketplace routes, which
 * decide who may download (edition checks, yanked releases, test expiry) and then 302 to a SHORT-LIVED
 * signed R2 link (see downloadUrl). That way the bucket itself can stay private: no public custom domain
 * or r2.dev URL is needed for the app to install anything. The app verifies the sha256 from the registry,
 * so the storage host does not need to be trusted.
 *
 * Locally (no R2 credentials) files are written to ./.data/packages and the
 * stored reference is "local:<relative path>".
 */

const LOCAL_ROOT = path.join(process.cwd(), ".data");

/** How long a signed download link stays valid. Redirects are followed immediately, so this can be short. */
const DOWNLOAD_LINK_SECONDS = 300;

interface R2Config {
  client: S3Client;
  bucket: string;
  publicBase: string;
}

let cachedR2: R2Config | null | undefined;

function getR2Config(): R2Config | null {
  if (cachedR2 !== undefined) return cachedR2;

  const endpoint =
    process.env.R2_ENDPOINT ||
    (process.env.R2_ACCOUNT_ID ? `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com` : "");
  const accessKeyId = process.env.R2_ACCESS_KEY_ID || "";
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || "";
  const bucket = process.env.R2_BUCKET || "gratux";
  const publicBase = (process.env.R2_PUBLIC_BASE_URL || "").replace(/\/+$/, "");

  // Nothing R2-related configured: fall back to disk on local dev.
  if (!endpoint && !accessKeyId && !secretAccessKey && !publicBase && !process.env.R2_BUCKET) {
    return (cachedR2 = null);
  }

  // Endpoint/public domain can be pre-filled in .env before API keys are added.
  // Treat that as "not configured" locally; uploads on Vercel still fail loudly.
  if (!accessKeyId && !secretAccessKey) return (cachedR2 = null);

  if (!endpoint || !accessKeyId || !secretAccessKey || !bucket || !publicBase) {
    throw new Error(
      "Cloudflare R2 is partially configured. Set R2_ENDPOINT (or R2_ACCOUNT_ID), R2_ACCESS_KEY_ID, " +
        "R2_SECRET_ACCESS_KEY, R2_BUCKET and R2_PUBLIC_BASE_URL.",
    );
  }

  return (cachedR2 = {
    client: new S3Client({
      region: "auto",
      endpoint,
      // Path-style (<endpoint>/<bucket>/<key>) avoids a per-bucket DNS name
      // (<bucket>.<account>.r2.cloudflarestorage.com), which some resolvers
      // fail to look up (EAI_AGAIN).
      forcePathStyle: true,
      maxAttempts: 8,
      credentials: { accessKeyId, secretAccessKey },
    }),
    bucket,
    publicBase,
  });
}

/** True when R2 is configured and this record already points at this bucket. */
export function isR2PackageUrl(ref: string): boolean {
  const config = getR2Config();
  return !!config && ref.startsWith(`${config.publicBase}/`);
}

/**
 * A stored package ref should be re-uploaded when R2 is configured but the
 * record still points to local disk or an old storage host.
 */
export function needsR2Migration(ref: string): boolean {
  const config = getR2Config();
  return !!config && !isR2PackageUrl(ref);
}

function objectKey(id: string, version: string): string {
  return `packages/${id}/${version}.gxpkg`;
}

function publicUrl(config: R2Config, key: string): string {
  return `${config.publicBase}/${key.split("/").map(encodeURIComponent).join("/")}`;
}

function keyFromUrl(ref: string, config: R2Config): string | null {
  const prefix = `${config.publicBase}/`;
  if (!ref.startsWith(prefix)) return null;
  try {
    return decodeURIComponent(ref.slice(prefix.length));
  } catch {
    return null;
  }
}

/**
 * The URL a download route should redirect to.
 *
 * For an object in this R2 bucket it is a signed link that works for a few minutes and needs no public
 * access to the bucket. Anything else (other host, no R2 configured) is returned unchanged, and so is the
 * stored link if signing fails, so a signing problem never breaks downloads while the bucket is still public.
 */
export async function downloadUrl(ref: string, seconds = DOWNLOAD_LINK_SECONDS): Promise<string> {
  const config = getR2Config();
  if (!config) return ref;
  const key = keyFromUrl(ref, config);
  if (!key) return ref;
  try {
    return await getSignedUrl(config.client, new GetObjectCommand({ Bucket: config.bucket, Key: key }), { expiresIn: seconds });
  } catch {
    return ref;
  }
}

export interface UploadProgress {
  loaded: number;
  total: number;
}

const TRANSIENT_NETWORK_CODES = new Set(["EAI_AGAIN", "ENOTFOUND", "ECONNRESET", "ETIMEDOUT", "ECONNREFUSED", "EPIPE"]);

function networkCode(error: unknown): string {
  const e = error as { code?: string; cause?: { code?: string } } | null;
  return e?.code ?? e?.cause?.code ?? "";
}

const mb = (n: number) => (n / 1024 / 1024).toFixed(1);

/** Terminal progress bar (only when stderr is a TTY, so servers stay silent). */
function terminalProgress(label: string): ((p: UploadProgress) => void) | undefined {
  if (!process.stderr.isTTY) return undefined;
  const started = Date.now();
  let last = 0;
  return ({ loaded, total }) => {
    const now = Date.now();
    const done = total > 0 && loaded >= total;
    if (!done && now - last < 100) return;
    last = now;
    const ratio = total > 0 ? Math.min(1, loaded / total) : 0;
    const width = 30;
    const filled = Math.round(ratio * width);
    const seconds = Math.max(0.001, (now - started) / 1000);
    const speed = loaded / seconds;
    const eta = speed > 0 && total > loaded ? Math.ceil((total - loaded) / speed) : 0;
    process.stderr.write(
      `\r${label} [${"█".repeat(filled)}${"░".repeat(width - filled)}] ` +
        `${(ratio * 100).toFixed(1).padStart(5)}%  ${mb(loaded)}/${mb(total)} MB  ` +
        `${mb(speed)} MB/s  ETA ${eta}s   `,
    );
    if (done) process.stderr.write("\n");
  };
}

async function storeObject(
  key: string,
  bytes: Uint8Array,
  contentType = "application/zip",
  contentDisposition?: string,
  onProgress?: (progress: UploadProgress) => void,
): Promise<string> {
  const config = getR2Config();

  if (config) {
    const report = onProgress ?? terminalProgress(`Uploading ${path.basename(key)}`);
    const maxTries = 6;
    for (let attempt = 1; ; attempt++) {
      try {
        const upload = new Upload({
          client: config.client,
          queueSize: 4,
          partSize: 8 * 1024 * 1024,
          leavePartsOnError: false,
          params: {
            Bucket: config.bucket,
            Key: key,
            Body: Buffer.from(bytes),
            ContentType: contentType,
            ...(contentDisposition ? { ContentDisposition: contentDisposition } : {}),
            CacheControl: "public, max-age=31536000, immutable",
          },
        });
        if (report) {
          upload.on("httpUploadProgress", (p) => report({ loaded: p.loaded ?? 0, total: p.total ?? bytes.byteLength }));
        }
        await upload.done();
        report?.({ loaded: bytes.byteLength, total: bytes.byteLength });
        return publicUrl(config, key);
      } catch (error) {
        const code = networkCode(error);
        if (attempt >= maxTries || !TRANSIENT_NETWORK_CODES.has(code)) throw error;
        const wait = Math.min(15, attempt * 3);
        if (process.stderr.isTTY) {
          process.stderr.write(`\n[WARN] ${code} (try ${attempt}/${maxTries}). ${wait}s me phir koshish...\n`);
        }
        await new Promise((resolve) => setTimeout(resolve, wait * 1000));
      }
    }
  }

  if (process.env.VERCEL) {
    throw new Error("Package storage is not configured. Add Cloudflare R2 credentials to this Vercel project.");
  }
  const file = path.join(LOCAL_ROOT, key);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, bytes);
  return `local:${key}`;
}

export async function storePackage(id: string, version: string, bytes: Uint8Array): Promise<string> {
  return storeObject(objectKey(id, version), bytes);
}

/** APKs of the apps listed on the marketplace (Gratux Pro, …). */
export async function storeAppApk(
  id: string,
  version: string,
  bytes: Uint8Array,
  onProgress?: (progress: UploadProgress) => void,
): Promise<string> {
  return storeObject(
    `apps/${id}/${version}.apk`,
    bytes,
    "application/vnd.android.package-archive",
    `attachment; filename="${id}-${version}.apk"`,
    onProgress,
  );
}

/** Pending submissions live outside packages/ until an admin approves them. */
export async function storeSubmissionPackage(submissionId: string, bytes: Uint8Array): Promise<string> {
  return storeObject(`submissions/${submissionId}.gxpkg`, bytes);
}

export async function readLocalPackage(ref: string): Promise<Buffer | null> {
  const rel = ref.replace(/^local:/, "");
  if (rel.includes("..")) return null;
  try {
    return await fs.readFile(path.join(LOCAL_ROOT, rel));
  } catch {
    return null;
  }
}

/** Read a package (published or pending) from local disk or R2. */
export async function readStoredPackage(ref: string): Promise<Buffer | null> {
  if (ref.startsWith("local:")) return readLocalPackage(ref);

  const config = getR2Config();
  if (!config) return null;
  const key = keyFromUrl(ref, config);
  if (!key) return null;
  try {
    const result = await config.client.send(new GetObjectCommand({ Bucket: config.bucket, Key: key }));
    if (!result.Body) return null;
    return Buffer.from(await result.Body.transformToByteArray());
  } catch {
    return null;
  }
}

export async function removePackage(ref: string): Promise<void> {
  if (ref.startsWith("local:")) {
    const rel = ref.slice("local:".length);
    if (rel.includes("..")) return;
    await fs.rm(path.join(LOCAL_ROOT, rel), { force: true });
    return;
  }

  const config = getR2Config();
  if (!config) return;
  const key = keyFromUrl(ref, config);
  if (!key) return;
  await config.client.send(new DeleteObjectCommand({ Bucket: config.bucket, Key: key }));
}
