import mongoose, { Schema, type Model } from "mongoose";
import type { AppRecord, AppRelease, ExtensionKind, ExtensionRecord, ReleaseRecord, SubmissionRecord, SubmissionStatus } from "./types.ts";

/**
 * MongoDB (Mongoose) connection for the marketplace metadata store.
 *
 * Next.js runs route handlers in short-lived serverless functions, so the
 * connection is cached on globalThis and reused across invocations. Models are
 * also reused during `next dev` hot reloads to avoid OverwriteModelError.
 */

const releaseSchema = new Schema<ReleaseRecord>(
  {
    version: { type: String, required: true },
    hash: { type: String, required: true },
    size: { type: Number, required: true, min: 0 },
    blobUrl: { type: String, required: true },
    date: { type: String, required: true },
    notes: { type: String, default: "" },
    permissions: { type: [String], default: [] },
    sdk: { type: String, default: "*" },
    type: { type: String, enum: ["typescript", "javascript", "declarative"] satisfies ExtensionKind[], required: true },
    yanked: { type: Boolean, default: false },
    channel: { type: String, enum: ["production", "test"], default: "production" },
    expiresAt: { type: String, default: "" },
  },
  { _id: false },
);

/** Stored document: the public ExtensionRecord plus the download counter. */
export interface ExtensionDocument extends ExtensionRecord {
  downloads: number;
}

const extensionSchema = new Schema<ExtensionDocument>(
  {
    id: { type: String, required: true, unique: true },
    publisher: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    longDescription: { type: String, default: "" },
    categories: { type: [String], default: [] },
    icon: { type: String, default: "" },
    repository: { type: String, default: "" },
    verified: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
    releases: { type: [releaseSchema], default: [] },
    downloads: { type: Number, default: 0, min: 0 },
  },
  {
    collection: "extensions",
    // `id` is the extension id from gratux.json, not Mongo's _id virtual.
    id: false,
    versionKey: false,
  },
);

export const ExtensionModel: Model<ExtensionDocument> =
  (mongoose.models.Extension as Model<ExtensionDocument> | undefined) ??
  mongoose.model<ExtensionDocument>("Extension", extensionSchema);

/** Stored submission: public fields plus a hashed uploader IP for rate limiting. */
export interface SubmissionDocument extends SubmissionRecord {
  ipHash: string;
}

const submissionSchema = new Schema<SubmissionDocument>(
  {
    id: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"] satisfies SubmissionStatus[],
      default: "pending",
      required: true,
    },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
    reviewedAt: { type: String, default: "" },
    reviewNote: { type: String, default: "" },
    submittedBy: { type: String, default: "Anonymous" },
    contact: { type: String, default: "" },
    notes: { type: String, default: "" },
    packageId: { type: String, required: true },
    packageVersion: { type: String, required: true },
    publisher: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    longDescription: { type: String, default: "" },
    categories: { type: [String], default: [] },
    icon: { type: String, default: "" },
    repository: { type: String, default: "" },
    hash: { type: String, required: true },
    size: { type: Number, required: true, min: 0 },
    type: { type: String, enum: ["typescript", "javascript", "declarative"] satisfies ExtensionKind[], required: true },
    sdk: { type: String, default: "*" },
    permissions: { type: [String], default: [] },
    fileCount: { type: Number, default: 0 },
    warnings: { type: [String], default: [] },
    packageRef: { type: String, required: true },
    extensionId: { type: String, default: "" },
    releaseVersion: { type: String, default: "" },
    ipHash: { type: String, default: "" },
  },
  {
    collection: "submissions",
    id: false,
    versionKey: false,
  },
);

submissionSchema.index({ status: 1, createdAt: -1 });
submissionSchema.index({ ipHash: 1, createdAt: -1 });
submissionSchema.index({ packageId: 1, packageVersion: 1, status: 1 });

export const SubmissionModel: Model<SubmissionDocument> =
  (mongoose.models.Submission as Model<SubmissionDocument> | undefined) ??
  mongoose.model<SubmissionDocument>("Submission", submissionSchema);

// ------------------------------------------------------------------ apps

const appReleaseSchema = new Schema<AppRelease>(
  {
    version: { type: String, required: true },
    versionCode: { type: Number, required: true, min: 0 },
    hash: { type: String, required: true },
    size: { type: Number, required: true, min: 0 },
    blobUrl: { type: String, required: true },
    certificateSha256: { type: String, default: "" },
    date: { type: String, required: true },
    notes: { type: String, default: "" },
    minSdk: { type: Number, default: 0 },
    targetSdk: { type: Number, default: 0 },
    abis: { type: [String], default: [] },
    yanked: { type: Boolean, default: false },
    // Mandatory update flag (Gratux Pro blocks older builds until they update).
    required: { type: Boolean, default: false },
  },
  { _id: false },
);

/** Stored app document: the public AppRecord plus the download counter. */
export interface AppDocument extends AppRecord {
  downloads: number;
}

const appSchema = new Schema<AppDocument>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    publisher: { type: String, default: "" },
    description: { type: String, default: "" },
    longDescription: { type: String, default: "" },
    packageId: { type: String, default: "" },
    certificateSha256: { type: String, default: "" },
    license: { type: String, default: "" },
    sourceUrl: { type: String, default: "" },
    playStoreUrl: { type: String, default: "" },
    categories: { type: [String], default: [] },
    icon: { type: String, default: "" },
    published: { type: Boolean, default: true },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
    releases: { type: [appReleaseSchema], default: [] },
    downloads: { type: Number, default: 0, min: 0 },
  },
  { collection: "apps", id: false, versionKey: false },
);

export const AppModel: Model<AppDocument> =
  (mongoose.models.App as Model<AppDocument> | undefined) ??
  mongoose.model<AppDocument>("App", appSchema);


interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalForMongoose = globalThis as typeof globalThis & {
  __gratuxMongoose?: MongooseCache;
};

const cached: MongooseCache = (globalForMongoose.__gratuxMongoose ??= { conn: null, promise: null });

export function hasMongoUri(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

export async function connectMongo(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Add it to .env.local (or the Vercel project) to use the marketplace database.",
    );
  }

  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10_000,
      })
      .then((instance) => {
        cached.conn = instance;
        return instance;
      })
      .catch((error: unknown) => {
        cached.promise = null;
        throw error;
      });
  }

  return cached.promise;
}

/** Close the connection so CLI scripts exit cleanly. */
export async function disconnectMongo(): Promise<void> {
  cached.conn = null;
  cached.promise = null;
  await mongoose.disconnect();
}
