import { promises as fs } from "node:fs";
import path from "node:path";
import { connectMongo, AppModel, ExtensionModel, hasMongoUri, type AppDocument, type ExtensionDocument } from "./db.ts";
import type { AppRecord, ExtensionRecord } from "./types.ts";

/**
 * Metadata store.
 *
 * Production and local development: MongoDB via Mongoose (`MONGODB_URI`).
 * Fallback: a JSON file in ./.data, used only when MONGODB_URI is not set and
 * the app is not running on Vercel.
 */

// ------------------------------------------------------------- local fallback

interface LocalDb {
  ext: Record<string, ExtensionRecord>;
  downloads: Record<string, number>;
  apps?: Record<string, AppRecord>;
  appDownloads?: Record<string, number>;
}

const LOCAL_FILE = path.join(process.cwd(), ".data", "db.json");

function ensureLocalAllowed() {
  if (process.env.VERCEL) {
    throw new Error(
      "Storage is not configured. Add a MongoDB connection string (MONGODB_URI) to this Vercel project.",
    );
  }
}

async function readLocal(): Promise<LocalDb> {
  ensureLocalAllowed();
  try {
    return JSON.parse(await fs.readFile(LOCAL_FILE, "utf8")) as LocalDb;
  } catch {
    return { ext: {}, downloads: {} };
  }
}

async function writeLocal(db: LocalDb) {
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  const tmp = LOCAL_FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, LOCAL_FILE);
}

// ------------------------------------------------------------------- mongodb

const useMongo = () => hasMongoUri();

function toRecord(doc: ExtensionDocument & { _id?: unknown }): ExtensionRecord {
  const { _id: _ignoredId, downloads: _ignoredDownloads, ...record } = doc;
  return {
    ...record,
    categories: record.categories ?? [],
    releases: (record.releases ?? []).map((release) => ({
      ...release,
      permissions: release.permissions ?? [],
    })),
  };
}

function toRecords(docs: (ExtensionDocument & { _id?: unknown })[]): ExtensionRecord[] {
  return docs.map(toRecord).sort(byName);
}

// ----------------------------------------------------------------- public API

export async function listExtensions(): Promise<ExtensionRecord[]> {
  if (!useMongo()) return Object.values((await readLocal()).ext).sort(byName);
  await connectMongo();
  const docs = await ExtensionModel.find().exec();
  return toRecords(docs.map((doc) => doc.toObject() as ExtensionDocument & { _id?: unknown }));
}

export async function getExtension(id: string): Promise<ExtensionRecord | null> {
  if (!useMongo()) return (await readLocal()).ext[id] ?? null;
  await connectMongo();
  const doc = await ExtensionModel.findOne({ id }).exec();
  return doc ? toRecord(doc.toObject() as ExtensionDocument & { _id?: unknown }) : null;
}

export async function saveExtension(record: ExtensionRecord): Promise<void> {
  if (!useMongo()) {
    const db = await readLocal();
    db.ext[record.id] = record;
    await writeLocal(db);
    return;
  }
  await connectMongo();
  await ExtensionModel.updateOne(
    { id: record.id },
    { $set: record },
    { upsert: true, runValidators: true },
  ).exec();
}

export async function deleteExtension(id: string): Promise<void> {
  if (!useMongo()) {
    const db = await readLocal();
    delete db.ext[id];
    delete db.downloads[id];
    await writeLocal(db);
    return;
  }
  await connectMongo();
  await ExtensionModel.deleteOne({ id }).exec();
}

export async function getDownloads(ids: string[]): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  if (ids.length === 0) return out;
  if (!useMongo()) {
    const db = await readLocal();
    for (const id of ids) out[id] = db.downloads[id] ?? 0;
    return out;
  }
  await connectMongo();
  const docs = (await ExtensionModel.find({ id: { $in: ids } })
    .select({ id: 1, downloads: 1 })
    .lean()
    .exec()) as unknown as { id: string; downloads?: number }[];
  for (const id of ids) out[id] = 0;
  for (const doc of docs) out[doc.id] = Number(doc.downloads ?? 0) || 0;
  return out;
}

export async function incrementDownloads(id: string): Promise<void> {
  if (!useMongo()) {
    const db = await readLocal();
    db.downloads[id] = (db.downloads[id] ?? 0) + 1;
    await writeLocal(db);
    return;
  }
  await connectMongo();
  await ExtensionModel.updateOne({ id }, { $inc: { downloads: 1 } }).exec();
}

const byName = (a: ExtensionRecord, b: ExtensionRecord) => a.name.toLowerCase().localeCompare(b.name.toLowerCase());

// --------------------------------------------------------------------- apps

function toAppRecord(doc: AppDocument & { _id?: unknown }): AppRecord {
  const { _id: _ignoredId, downloads: _ignoredDownloads, ...record } = doc;
  return {
    ...record,
    certificateSha256: record.certificateSha256 ?? "",
    playStoreUrl: record.playStoreUrl ?? "",
    categories: record.categories ?? [],
    releases: (record.releases ?? []).map((release) => ({
      ...release,
      certificateSha256: release.certificateSha256 ?? record.certificateSha256 ?? "",
      abis: release.abis ?? [],
    })),
  };
}

export async function listApps(): Promise<AppRecord[]> {
  if (!useMongo()) return Object.values((await readLocal()).apps ?? {}).sort(byAppName);
  await connectMongo();
  const docs = await AppModel.find().exec();
  return docs
    .map((doc) => toAppRecord(doc.toObject() as AppDocument & { _id?: unknown }))
    .sort(byAppName);
}

export async function getApp(id: string): Promise<AppRecord | null> {
  if (!useMongo()) return (await readLocal()).apps?.[id] ?? null;
  await connectMongo();
  const doc = await AppModel.findOne({ id }).exec();
  return doc ? toAppRecord(doc.toObject() as AppDocument & { _id?: unknown }) : null;
}

export async function saveApp(record: AppRecord): Promise<void> {
  if (!useMongo()) {
    const db = await readLocal();
    db.apps = { ...(db.apps ?? {}), [record.id]: record };
    await writeLocal(db);
    return;
  }
  await connectMongo();
  await AppModel.updateOne(
    { id: record.id },
    { $set: record },
    { upsert: true, runValidators: true },
  ).exec();
}

export async function deleteApp(id: string): Promise<void> {
  if (!useMongo()) {
    const db = await readLocal();
    if (db.apps) delete db.apps[id];
    if (db.appDownloads) delete db.appDownloads[id];
    await writeLocal(db);
    return;
  }
  await connectMongo();
  await AppModel.deleteOne({ id }).exec();
}

export async function getAppDownloads(ids: string[]): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const id of ids) out[id] = 0;
  if (ids.length === 0) return out;
  if (!useMongo()) {
    const db = await readLocal();
    for (const id of ids) out[id] = db.appDownloads?.[id] ?? 0;
    return out;
  }
  await connectMongo();
  const docs = (await AppModel.find({ id: { $in: ids } })
    .select({ id: 1, downloads: 1 })
    .lean()
    .exec()) as unknown as { id: string; downloads?: number }[];
  for (const doc of docs) out[doc.id] = Number(doc.downloads ?? 0) || 0;
  return out;
}

export async function incrementAppDownloads(id: string): Promise<void> {
  if (!useMongo()) {
    const db = await readLocal();
    db.appDownloads = { ...(db.appDownloads ?? {}), [id]: (db.appDownloads?.[id] ?? 0) + 1 };
    await writeLocal(db);
    return;
  }
  await connectMongo();
  await AppModel.updateOne({ id }, { $inc: { downloads: 1 } }).exec();
}

const byAppName = (a: AppRecord, b: AppRecord) => a.name.toLowerCase().localeCompare(b.name.toLowerCase());
