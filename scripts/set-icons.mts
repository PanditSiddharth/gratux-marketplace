/**
 * Gives every extension in the marketplace database an icon.
 *
 *   npm run icons               (or: node --experimental-strip-types scripts/set-icons.mts)
 *   npm run icons -- --dry-run  only print what would change
 *   npm run icons -- --force    also replace icons that are already set
 *
 * For each extension it writes public/icons/<id>.svg (a rounded square with a gradient and a short
 * symbol) and sets the `icon` field to <GRATUX_PUBLIC_URL>/icons/<id>.svg. Only the `icon` and
 * `updatedAt` fields are touched, so releases, downloads and everything else stay as they are, and
 * old app versions that ignore `icon` keep working. Deploy the marketplace afterwards so the files
 * under public/icons are served. Add to package.json: "icons": "node --experimental-strip-types scripts/set-icons.mts"
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ExtensionModel, connectMongo, disconnectMongo } from "../lib/db.ts";

function loadDotEnv(): void {
  for (const file of [".env.local", ".env"]) {
    let text: string;
    try {
      text = readFileSync(file, "utf8");
    } catch {
      continue;
    }
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith("#")) continue;
      const eq = line.indexOf("=");
      if (eq <= 0) continue;
      const key = line.slice(0, eq).trim();
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || process.env[key] !== undefined) continue;
      let value = line.slice(eq + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      process.env[key] = value;
    }
  }
}
loadDotEnv();

const here = dirname(fileURLToPath(import.meta.url));
const iconDir = join(here, "..", "public", "icons");
const baseUrl = (process.env.GRATUX_PUBLIC_URL || "https://gratux.studic.in").replace(/\/$/, "");
const dryRun = process.argv.includes("--dry-run");
const force = process.argv.includes("--force");

/** Short symbols for the known extensions (matched on the end of the id). */
const GLYPHS: Record<string, string> = {
  "language-python": "Py",
  "language-javascript": "JS",
  "language-go": "Go",
  "language-rust": "Rs",
  "language-cpp": "C++",
  "language-css": "CSS",
  "language-html": "</>",
  "language-json": "{ }",
  "language-lua": "Lua",
  "language-shell": "$_",
  "language-yaml": "YML",
  "ssh-remote": "SSH",
  "html-runner": "▶",
  "mp4-player": "▶",
  "pdf-reader": "PDF",
  "json-tools": "{ }",
  "project-dashboard": "▦",
  "terminal-runner": ">_",
  "todo-tree": "✓",
  "word-count": "Aa",
};

const PALETTE: Array<[string, string]> = [
  ["#6C8CFF", "#3D4DB7"], ["#F08A5D", "#B83B5E"], ["#4FC1A6", "#1F7A8C"], ["#F9C74F", "#F3722C"],
  ["#9B72CF", "#4A3F9F"], ["#5BC0EB", "#2A6FDB"], ["#8AC926", "#2F7D32"], ["#FF6B9D", "#C44569"],
];

function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

function escapeXml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function glyphFor(id: string, name: string): string {
  const tail = id.includes(".") ? id.slice(id.indexOf(".") + 1) : id;
  return GLYPHS[tail] ?? (name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2) || "Gx");
}

function svg(id: string, name: string): string {
  const [a, b] = PALETTE[hash(id) % PALETTE.length];
  const glyph = glyphFor(id, name);
  const size = glyph.length <= 1 ? 64 : glyph.length === 2 ? 52 : glyph.length === 3 ? 42 : 34;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="128" height="128" rx="28" fill="url(#g)"/>
<text x="64" y="${64 + size * 0.35}" font-family="Arial, Helvetica, sans-serif" font-size="${size}" font-weight="700" text-anchor="middle" fill="#ffffff">${escapeXml(glyph)}</text>
</svg>
`;
}

async function main() {
  await connectMongo();
  const all = await ExtensionModel.find({}, { id: 1, name: 1, icon: 1 }).lean();
  console.log(`${all.length} extension(s) in the database${dryRun ? " (dry run)" : ""}`);
  if (!dryRun) mkdirSync(iconDir, { recursive: true });

  let changed = 0;
  for (const ext of all) {
    const id = String(ext.id);
    const url = `${baseUrl}/icons/${id}.svg`;
    const hasIcon = typeof ext.icon === "string" && ext.icon.trim() !== "";
    if (hasIcon && !force) {
      console.log(`keep  ${id}: already has an icon`);
      continue;
    }
    console.log(`${dryRun ? "plan " : "set  "} ${id} -> ${url}`);
    if (!dryRun) {
      writeFileSync(join(iconDir, `${id}.svg`), svg(id, String(ext.name ?? id)));
      await ExtensionModel.updateOne({ id }, { $set: { icon: url, updatedAt: new Date().toISOString() } });
    }
    changed++;
  }
  console.log(`\n${changed} icon(s) ${dryRun ? "would be set" : "set"}. Deploy the marketplace so ${baseUrl}/icons/*.svg is served.`);
}

try {
  await main();
} finally {
  await disconnectMongo().catch(() => undefined);
}
