import mongoose, { Schema, type Connection, type Model } from "mongoose";
import type { AppRecord, AppRelease, ExtensionKind, ExtensionRecord, ReleaseRecord, SubmissionRecord, SubmissionStatus } from "./types.ts";

/**
 * MongoDB (Mongoose) connection for the marketplace metadata store.
 *
 * Node / Vercel / CLI scripts: one connection is cached on globalThis and
 * reused (cheap, safe).
 *
 * Cloudflare Workers: NEVER share a connection between requests. A TCP socket
 * (and every promise waiting on it) belongs to the request that opened it; when
 * a later request awaits it, the runtime cancels that request with "Worker's
 * code had hung" (Error 1101). So on Workers every model operation runs on its
 * own short-lived connection that is created inside the current request and
 * closed shortly afterwards.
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
    playUpdate: { type: Schema.Types.Mixed },
    playHistory: { type: Schema.Types.Mixed },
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

// -------------------------------------------------------- runtime detection

/** True inside a Cloudflare Worker (documented user agent), or when forced via env. */
export const isWorkersRuntime: boolean =
  (typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers") ||
  process.env.GRATUX_DB_PER_OPERATION === "1";

const CONNECT_OPTIONS = {
  bufferCommands: true, // a fresh connection is returned before it is open; queue until ready
  bufferTimeoutMS: 10_000,
  maxPoolSize: 2,
  minPoolSize: 0,
  serverSelectionTimeoutMS: 8_000,
  socketTimeoutMS: 20_000,
} as const;

/** How long a per-operation connection stays open, so chained queries can finish. */
const PER_OPERATION_LIFETIME_MS = 4_000;

function mongoUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Add it to .env.local (or the Worker/Vercel project) to use the marketplace database.",
    );
  }
  return uri;
}

/**
 * Model that is safe on every runtime. Off Workers it is the normal global model.
 * On Workers each call of a model function (find, updateOne, ...) opens a new
 * connection inside the current request; the returned Query is bound to it.
 */
function safeModel<T>(name: string, schema: Schema<T>): Model<T> {
  const base = (mongoose.models[name] as Model<T> | undefined) ?? mongoose.model<T>(name, schema);
  if (!isWorkersRuntime) return base;

  const forRequest = (): Model<T> => {
    const connection: Connection = mongoose.createConnection(mongoUri(), CONNECT_OPTIONS);
    // Never let a failed/closed socket become an unhandled rejection that could stall the request.
    connection.on("error", () => undefined);
    setTimeout(() => {
      void connection.close().catch(() => undefined);
    }, PER_OPERATION_LIFETIME_MS);
    return connection.model<T>(name, schema);
  };

  return new Proxy(base, {
    get(target, prop) {
      const value = Reflect.get(target, prop, target) as unknown;
      // Plain properties (modelName, schema, ...) need no connection.
      if (typeof value !== "function" || typeof prop === "symbol" || prop === "constructor") return value;
      return (...args: unknown[]) => {
        const model = forRequest() as unknown as Record<string, (...a: unknown[]) => unknown>;
        return model[prop](...args);
      };
    },
    construct(_target, args) {
      return new (forRequest() as unknown as new (...a: unknown[]) => unknown)(...args) as object;
    },
  });
}

export const ExtensionModel: Model<ExtensionDocument> = safeModel<ExtensionDocument>("Extension", extensionSchema);
export const SubmissionModel: Model<SubmissionDocument> = safeModel<SubmissionDocument>("Submission", submissionSchema);
export const AppModel: Model<AppDocument> = safeModel<AppDocument>("App", appSchema);

// ------------------------------------------------------ shared connection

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

/**
 * Node/Vercel/scripts: connects (once) and returns the shared connection.
 * Workers: only validates the configuration; the models open their own
 * per-request connections (see safeModel). Callers just `await connectMongo()`.
 */
export async function connectMongo(): Promise<typeof mongoose> {
  const uri = mongoUri();
  if (isWorkersRuntime) return mongoose;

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
