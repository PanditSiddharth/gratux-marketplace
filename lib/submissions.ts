import { createHash, randomUUID } from "node:crypto";
import { removePackage, readStoredPackage, storeSubmissionPackage } from "./blob.ts";
import { connectMongo, SubmissionModel, type SubmissionDocument } from "./db.ts";
import { HttpError } from "./errors.ts";
import { inspectPackage, PackageError } from "./package.ts";
import { publishPackage } from "./publish.ts";
import { getExtension } from "./store.ts";
import type { SubmissionRecord, SubmissionStatus } from "./types.ts";

/**
 * Community submissions.
 *
 * A submitted .gxpkg is validated with the same rules as the app, stored under
 * submissions/ in R2 (or ./.data locally), and added to MongoDB as "pending".
 * Nothing appears in the public registry until an admin approves it.
 */

export interface SubmitOptions {
  submittedBy?: unknown;
  contact?: unknown;
  notes?: unknown;
  /** Request IP, used only as a salted hash for basic rate limiting. */
  ip?: string;
}

const MAX_PENDING_PER_HOUR = 10;

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function hashIp(ip: string): string {
  if (!ip) return "";
  const salt = process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "gratux-marketplace";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

function toRecord(doc: SubmissionDocument & { _id?: unknown }): SubmissionRecord {
  const { _id: _ignoredId, ipHash: _ignoredIp, ...record } = doc;
  return {
    ...record,
    categories: record.categories ?? [],
    permissions: record.permissions ?? [],
    warnings: record.warnings ?? [],
  };
}

export async function submitPackage(bytes: Uint8Array, options: SubmitOptions = {}): Promise<SubmissionRecord> {
  let inspected;
  try {
    inspected = inspectPackage(bytes);
  } catch (e) {
    if (e instanceof PackageError) throw new HttpError(422, e.message);
    throw e;
  }

  const { manifest, hash, size, warnings, fileCount } = inspected;
  const existing = await getExtension(manifest.id);
  if (existing) {
    if (existing.publisher !== manifest.publisher) {
      throw new HttpError(409, `Publisher mismatch: ${manifest.id} belongs to '${existing.publisher}', the package says '${manifest.publisher}'`);
    }
    if (existing.releases.some((r) => r.version === manifest.version)) {
      throw new HttpError(409, `Version ${manifest.version} of ${manifest.id} already exists. Bump the version in gratux.json.`);
    }
  }

  await connectMongo();
  const duplicate = await SubmissionModel.findOne({
    packageId: manifest.id,
    packageVersion: manifest.version,
    status: "pending",
  })
    .lean()
    .exec();
  if (duplicate) {
    throw new HttpError(409, `Version ${manifest.version} of ${manifest.id} is already waiting for review.`);
  }

  const ipHash = hashIp(options.ip?.trim() ?? "");
  if (ipHash) {
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const recent = await SubmissionModel.countDocuments({ ipHash, createdAt: { $gte: since } }).exec();
    if (recent >= MAX_PENDING_PER_HOUR) {
      throw new HttpError(429, "Too many submissions from this network. Please try again later.");
    }
  }

  const id = randomUUID();
  const packageRef = await storeSubmissionPackage(id, bytes);
  const now = new Date().toISOString();
  const doc: SubmissionDocument = {
    id,
    status: "pending",
    createdAt: now,
    updatedAt: now,
    reviewedAt: "",
    reviewNote: "",
    submittedBy: text(options.submittedBy, 120) || "Anonymous",
    contact: text(options.contact, 200),
    notes: text(options.notes, 2000),
    packageId: manifest.id,
    packageVersion: manifest.version,
    publisher: manifest.publisher,
    name: manifest.name,
    description: manifest.description,
    longDescription: manifest.longDescription.slice(0, 20000),
    categories: manifest.categories.slice(0, 8),
    icon: /^(https?:\/\/|data:image\/)/i.test(manifest.icon) ? manifest.icon : "",
    repository: manifest.repository,
    hash,
    size,
    type: manifest.type,
    sdk: manifest.engines.gratux?.trim() || "*",
    permissions: manifest.permissions,
    fileCount,
    warnings,
    packageRef,
    extensionId: "",
    releaseVersion: "",
    ipHash,
  };

  try {
    await SubmissionModel.create(doc);
  } catch (e) {
    await removePackage(packageRef).catch(() => undefined);
    throw e;
  }
  return toRecord(doc);
}

export async function listSubmissions(
  options: { status?: SubmissionStatus; limit?: number } = {},
): Promise<SubmissionRecord[]> {
  await connectMongo();
  const query = options.status ? { status: options.status } : {};
  const limit = Math.max(1, Math.min(options.limit ?? 100, 200));
  const docs = await SubmissionModel.find(query).sort({ createdAt: -1 }).limit(limit).lean().exec();
  return (docs as unknown as (SubmissionDocument & { _id?: unknown })[]).map(toRecord);
}

export async function getSubmission(id: string): Promise<SubmissionRecord | null> {
  await connectMongo();
  const doc = await SubmissionModel.findOne({ id }).lean().exec();
  return doc ? toRecord(doc as unknown as SubmissionDocument & { _id?: unknown }) : null;
}

export async function countPendingSubmissions(): Promise<number> {
  await connectMongo();
  return SubmissionModel.countDocuments({ status: "pending" }).exec();
}

export async function approveSubmission(
  id: string,
  options: { reviewNote?: unknown; notes?: unknown } = {},
): Promise<{ extensionId: string; version: string; warnings: string[] }> {
  const submission = await getSubmission(id);
  if (!submission) throw new HttpError(404, "Submission not found");
  if (submission.status !== "pending") throw new HttpError(409, `Submission is already ${submission.status}`);

  const bytes = await readStoredPackage(submission.packageRef);
  if (!bytes) throw new HttpError(410, "The submitted package file is no longer available");

  const result = await publishPackage(bytes, {
    notes: text(options.notes, 2000) || submission.notes,
    categories: submission.categories,
    publish: true,
  });

  const now = new Date().toISOString();
  await SubmissionModel.updateOne(
    { id },
    {
      $set: {
        status: "approved",
        reviewedAt: now,
        updatedAt: now,
        reviewNote: text(options.reviewNote, 2000),
        extensionId: result.record.id,
        releaseVersion: result.release.version,
      },
    },
  ).exec();
  await removePackage(submission.packageRef).catch(() => undefined);

  return { extensionId: result.record.id, version: result.release.version, warnings: result.warnings };
}

export async function rejectSubmission(
  id: string,
  reviewNote: unknown,
): Promise<{ ok: true }> {
  const submission = await getSubmission(id);
  if (!submission) throw new HttpError(404, "Submission not found");
  if (submission.status !== "pending") throw new HttpError(409, `Submission is already ${submission.status}`);

  const now = new Date().toISOString();
  await SubmissionModel.updateOne(
    { id },
    {
      $set: {
        status: "rejected",
        reviewedAt: now,
        updatedAt: now,
        reviewNote: text(reviewNote, 2000),
      },
    },
  ).exec();
  await removePackage(submission.packageRef).catch(() => undefined);
  return { ok: true };
}
