/**
 * Ek hi baar me sab kuch naye R2 host par le jao: extensions, apps (APK), pending submissions.
 *
 * Kya karta hai: MongoDB ke har record me jo bhi text purane host se shuru hota hai
 * (blobUrl, icon, packageRef ...), usme sirf host badal deta hai. File ke path (key) wahi rehte hain.
 * R2 ki files ko haath nahi lagata.
 *
 * Usage (gratux-marketplace/ ke andar):
 *   node --experimental-transform-types scripts/rewrite-blob-host.mts                 # dry run (kuch likhta nahi)
 *   node --experimental-transform-types scripts/rewrite-blob-host.mts --apply         # sach me badlo
 *
 * Defaults:
 *   --from https://gtxcdn.studic.in
 *   --to   R2_PUBLIC_BASE_URL (.env se), warna https://gtxcdn.studic.in
 *
 * Safety:
 *   - --apply se pehle naye host par ek real file (HEAD request) check hoti hai. Jawab na mile to ruk jata hai
 *     (Custom Domain Active hone se pehle chalaoge to records nahi tootenge). Skip: --skip-check
 *   - Pehle ek backup file likhta hai: .data/host-rewrite-backup-<time>.json (purane URLs ke saath).
 *   - Dobara chalane par kuch nahi badalta (idempotent).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { AppModel, connectMongo, disconnectMongo, ExtensionModel, SubmissionModel } from "../lib/db.ts";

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
  const i = process.argv.indexOf(name);
  if (i < 0) return undefined;
  const v = process.argv[i + 1];
  if (!v || v.startsWith("--")) throw new Error(`${name} needs a value`);
  return v;
}

const clean = (url: string) => url.trim().replace(/\/+$/, "");

loadDotEnv();
const apply = process.argv.includes("--apply");
const skipCheck = process.argv.includes("--skip-check");
const FROM = clean(argValue("--from") || "https://gtxcdn.studic.in");
const TO = clean(argValue("--to") || process.env.R2_PUBLIC_BASE_URL || "https://gtxcdn.studic.in");

/** Text ya nested object/array me har string ke andar purana host badlo. Badla to naya value, warna wahi. */
function rewrite(value: unknown, counter: { n: number }): unknown {
  if (typeof value === "string") {
    if (value === FROM || value.startsWith(`${FROM}/`)) {
      counter.n++;
      return TO + value.slice(FROM.length);
    }
    return value;
  }
  if (Array.isArray(value)) return value.map((item) => rewrite(item, counter));
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, rewrite(v, counter)]));
  }
  return value;
}

interface Change {
  collection: string;
  id: string;
  fields: Record<string, unknown>;
  before: Record<string, unknown>;
  urls: number;
}

async function collect(
  collection: string,
  model: { find(): { lean(): { exec(): Promise<unknown[]> } } },
): Promise<{ changes: Change[]; total: number; rowIds: Map<string, unknown> }> {
  const docs = (await model.find().lean().exec()) as Record<string, unknown>[];
  const changes: Change[] = [];
  const rowIds = new Map<string, unknown>();
  for (const doc of docs) {
    const counter = { n: 0 };
    const fields: Record<string, unknown> = {};
    const before: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(doc)) {
      if (key === "_id") continue;
      const next = rewrite(value, counter);
      if (JSON.stringify(next) !== JSON.stringify(value)) {
        fields[key] = next;
        before[key] = value;
      }
    }
    if (counter.n > 0) {
      const id = String(doc.id ?? doc._id);
      rowIds.set(`${collection}:${id}`, doc._id);
      changes.push({ collection, id, fields, before, urls: counter.n });
    }
  }
  return { changes, total: docs.length, rowIds };
}

async function checkNewHost(sampleUrl: string | undefined): Promise<void> {
  if (!sampleUrl) {
    console.log("Check: koi URL mila hi nahi jise test kar sakein, skip.");
    return;
  }
  const target = TO + sampleUrl.slice(FROM.length);
  try {
    const response = await fetch(target, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(20_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    console.log(`Check OK: ${target} (${response.status})`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const cause = error instanceof Error && error.cause instanceof Error ? ` (${error.cause.message})` : "";
    throw new Error(
      `Naye host par file nahi mili: ${target}\n  ${message}${cause}\n` +
        "R2 -> bucket -> Settings -> Custom Domains me domain 'Active' hone do, phir dobara chalao. " +
        "(Ye check hatana ho to --skip-check.)",
    );
  }
}

async function main() {
  if (FROM === TO) throw new Error("--from aur --to same hain, kuch karne ko nahi.");
  console.log(`Purana host : ${FROM}`);
  console.log(`Naya host   : ${TO}`);
  console.log(apply ? "Mode        : APPLY (database me likhega)\n" : "Mode        : DRY RUN (kuch nahi likhega)\n");

  await connectMongo();
  const results = await Promise.all([
    collect("extensions", ExtensionModel as never),
    collect("apps", AppModel as never),
    collect("submissions", SubmissionModel as never),
  ]);

  const all = results.flatMap((r) => r.changes);
  const rowIds = new Map<string, unknown>();
  for (const r of results) for (const [k, v] of r.rowIds) rowIds.set(k, v);

  for (const [index, name] of ["extensions", "apps", "submissions"].entries()) {
    const r = results[index];
    const urls = r.changes.reduce((sum, c) => sum + c.urls, 0);
    console.log(`${name.padEnd(12)} ${r.changes.length}/${r.total} records badlenge (${urls} URLs)`);
    for (const c of r.changes) console.log(`   - ${c.id}: ${c.urls} URL`);
  }

  if (all.length === 0) {
    console.log("\nKuch badalna nahi hai (ya to ho chuka hai, ya purana host kisi record me nahi mila).");
    return;
  }

  const sample = (() => {
    for (const c of all) {
      const releases = c.before.releases as { blobUrl?: string }[] | undefined;
      const url = releases?.find((r) => typeof r.blobUrl === "string" && r.blobUrl.startsWith(`${FROM}/`))?.blobUrl;
      if (url) return url;
    }
    return undefined;
  })();

  if (!apply) {
    console.log("\nDry run poora. Sab theek lage to --apply ke saath dobara chalao.");
    return;
  }

  if (!skipCheck) await checkNewHost(sample);

  mkdirSync(".data", { recursive: true });
  const backup = `.data/host-rewrite-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  writeFileSync(backup, JSON.stringify({ from: FROM, to: TO, changes: all.map((c) => ({ collection: c.collection, id: c.id, before: c.before })) }, null, 2));
  console.log(`\nBackup: ${backup}`);

  const models = { extensions: ExtensionModel, apps: AppModel, submissions: SubmissionModel } as const;
  let written = 0;
  for (const change of all) {
    const model = models[change.collection as keyof typeof models] as unknown as {
      updateOne(filter: unknown, update: unknown): { exec(): Promise<unknown> };
    };
    await model.updateOne({ _id: rowIds.get(`${change.collection}:${change.id}`) }, { $set: change.fields }).exec();
    written++;
  }
  console.log(`Done: ${written} records update hue.`);
  console.log("Ab test karo: koi extension/APK download karke dekho. Sab sahi ho to purana api.gratux.studic.in record hata sakte ho.");
}

try {
  await main();
} catch (error) {
  console.error(`\nERROR: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
} finally {
  await disconnectMongo().catch(() => undefined);
}
