/**
 * Exact port of the Gratux app's extension rules (ExtensionManifest.kt,
 * Permissions.kt, ExtensionInstaller.kt). The marketplace must accept the same
 * packages the app accepts, and nothing the app would reject.
 *
 * Gratux Pro adds extra `pro.*` permissions (see PRO_PERMISSIONS). They are valid
 * here so Pro-only extensions can be published, but the registry only lists such
 * extensions to Gratux Pro (see lib/edition.ts); plain Gratux never sees them.
 */
import type { ExtensionKind } from "./types.ts";

export const SDK_VERSION = "2.3.0";
// Extensions written for SDK 1.x still install on any 2.x app (Versions.kt does the same).
const LEGACY_SDK_VERSION = "1.0.0";
export const MANIFEST_SCHEMA_VERSION = 1;

/** New packages use .gxpkg; .gxp is kept as a legacy download alias. */
export const PACKAGE_EXTENSION = ".gxpkg";
export const PACKAGE_EXTENSIONS = [".gxpkg", ".gxp"];

export function stripPackageExtension(name: string): string {
  return name.replace(/\.(gxpkg|gxp)$/i, "");
}

/** Device architectures accepted in `platform.arch` (Termux naming). */
export const SUPPORTED_ARCHITECTURES = new Set(["aarch64", "arm", "x86_64", "i686"]);

export const MAX_ENTRIES = 2000;
export const MAX_TOTAL_BYTES = 32 * 1024 * 1024;
export const MAX_ENTRY_BYTES = 8 * 1024 * 1024;
export const MAX_ID_LENGTH = 128;
export const ID_PATTERN = /^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)+$/;
export const RESERVED_IDS = new Set(["extension-data", "extensions-state"]);

// --------------------------------------------------------------- permissions

export interface PermissionSpec {
  id: string;
  label: string;
  description: string;
  dangerous: boolean;
}

/** Permissions of the Gratux (Play) app. Must stay identical to Permissions.kt (the selftest checks the count). */
export const PERMISSIONS: PermissionSpec[] = [
  { id: "editor.read", label: "Read the editor", description: "Read the active document, selections and cursor.", dangerous: false },
  { id: "editor.write", label: "Modify the editor", description: "Insert, replace and save text in the active document.", dangerous: true },
  { id: "editor.decorations", label: "Decorate the editor", description: "Paint line highlights and diagnostics.", dangerous: false },
  { id: "terminal.execute", label: "Run terminal commands", description: "Create terminals, send input and execute shell commands.", dangerous: true },
  { id: "terminal.read", label: "Read terminal output", description: "Read the visible terminal transcript.", dangerous: true },
  { id: "filesystem.read", label: "Read files", description: "Read files inside the workspace and the Gratux home.", dangerous: false },
  { id: "filesystem.write", label: "Write files", description: "Create, modify, rename and delete files in the workspace.", dangerous: true },
  { id: "filesystem.unrestricted", label: "Unrestricted filesystem", description: "Access paths outside the workspace and the Gratux home.", dangerous: true },
  { id: "workspace.read", label: "Read workspace information", description: "Workspace root, folders and file listings.", dangerous: false },
  { id: "workspace.write", label: "Change the workspace", description: "Switch workspace roots, save files and watch folders.", dangerous: true },
  { id: "network.request", label: "Network requests", description: "Perform HTTP requests from the extension.", dangerous: true },
  { id: "network.websocket", label: "WebSocket connections", description: "Open WebSocket connections.", dangerous: true },
  { id: "ui.panel", label: "Panel views", description: "Contribute views to the bottom panel.", dangerous: false },
  { id: "ui.sidebar", label: "Sidebar views", description: "Contribute views to the sidebar.", dangerous: false },
  { id: "ui.statusbar", label: "Status bar items", description: "Add items to the status bar.", dangerous: false },
  { id: "ui.notifications", label: "Notifications", description: "Show messages, quick picks and input boxes.", dangerous: false },
  { id: "android.notifications", label: "Android notifications", description: "Post system notifications.", dangerous: true },
  { id: "android.documents", label: "Document picker", description: "Open the Android document picker and read/write the result.", dangerous: true },
  { id: "android.clipboard", label: "Clipboard", description: "Read and write the system clipboard.", dangerous: true },
  { id: "android.share", label: "Share sheet", description: "Share text or files through Android intents.", dangerous: true },
  { id: "android.openUrl", label: "Open links", description: "Open HTTP(S) links in the browser.", dangerous: false },
  { id: "ai.request", label: "AI requests", description: "Send prompts to the configured AI providers.", dangerous: true },
  { id: "config.write", label: "Change settings", description: "Write extension and workspace settings.", dangerous: true },
  { id: "storage.secret", label: "Secure storage", description: "Store secrets in the Android Keystore.", dangerous: true },
  { id: "commands.register", label: "Register commands", description: "Add commands to the command palette.", dangerous: false },
  { id: "languages.register", label: "Register languages", description: "Contribute languages and language features.", dangerous: false },
  { id: "lsp.register", label: "Register language servers", description: "Register and start LSP servers in the Gratux prefix.", dangerous: true },
];

/** Permissions that exist only in Gratux Pro. Keep in sync with ProPermissions (probuilder/overlay/.../ProCore.kt). */
export const PRO_PERMISSIONS: PermissionSpec[] = [
  { id: "pro.android.permissions", label: "Manage Android permissions", description: "Request, allow and deny Android permissions of Gratux Pro.", dangerous: true },
  { id: "pro.sms.read", label: "Read SMS", description: "Read text messages on this device.", dangerous: true },
  { id: "pro.sms.send", label: "Send SMS", description: "Send text messages from this device.", dangerous: true },
  { id: "pro.sms.events", label: "Watch incoming SMS", description: "See text messages as they arrive. They are kept in memory only, never written to disk.", dangerous: true },
  { id: "pro.calls.read", label: "Read call log", description: "Read the call history.", dangerous: true },
  { id: "pro.calls.place", label: "Place calls", description: "Start phone calls.", dangerous: true },
  { id: "pro.contacts.read", label: "Read contacts", description: "Read and search the contact list.", dangerous: true },
  { id: "pro.contacts.write", label: "Change contacts", description: "Add and delete contacts.", dangerous: true },
  { id: "pro.calendar", label: "Calendar", description: "Read, add and delete calendar events.", dangerous: true },
  { id: "pro.media.read", label: "Read photos, videos and audio", description: "List media files in shared storage and copy them into the Gratux Pro captures folder.", dangerous: true },
  { id: "pro.notifications.read", label: "Read notifications", description: "Read notifications posted by other apps.", dangerous: true },
  { id: "pro.notifications.reply", label: "Act on notifications", description: "Reply to, tap and dismiss notifications of other apps.", dangerous: true },
  { id: "pro.apps.install", label: "Install apps", description: "Install APK files.", dangerous: true },
  { id: "pro.apps.manage", label: "Manage apps", description: "List, launch and uninstall apps.", dangerous: true },
  { id: "pro.device.info", label: "Device information", description: "Read device and system details.", dangerous: true },
  { id: "pro.access", label: "Control the screen", description: "Read the on-screen content of any app and tap, type, swipe, drag, scroll, wait for screens and take screenshots through the Accessibility Service. Needs the Accessibility Service enabled by you in Android settings.", dangerous: true },
  { id: "pro.system", label: "System controls", description: "Clipboard, vibration, torch, location, battery, Wi-Fi/Bluetooth info, sensors, volume, brightness, Do Not Disturb and app usage. Each also needs its own Android permission.", dangerous: true },
  { id: "pro.intent", label: "Open links and send intents", description: "Open any link, app screen or Android settings page and send intents to other apps. Phone calls are excluded. Opening a screen does not press anything in it.", dangerous: true },
  { id: "pro.shell", label: "Privileged shell (Shizuku)", description: "Run commands with Shizuku's shell rights: grant permissions without a dialog, switch Wi-Fi, mobile data, Bluetooth and airplane mode, install and remove apps silently, send input and read system logs. This is almost full control of the phone. Allow only for extensions you fully trust. Needs Shizuku running.", dangerous: true },
  { id: "pro.capture.camera", label: "Take photos", description: "Take photos with the camera. An ongoing notification is shown while the camera is in use. Files are saved in the Gratux Pro captures folder.", dangerous: true },
  { id: "pro.capture.microphone", label: "Record audio", description: "Record from the microphone (up to 10 minutes per recording). An ongoing notification is shown while recording.", dangerous: true },
  { id: "pro.capture.screen", label: "Capture the screen", description: "Take screenshots and record the screen. Android asks you to allow every single capture.", dangerous: true },
  { id: "pro.capture.hold", label: "Keep running in the background", description: "Start a visible foreground service (with an ongoing notification) so Gratux Pro keeps running.", dangerous: true },
  { id: "pro.security.admin", label: "Lock the screen", description: "Lock the device through the device-admin lock policy. It cannot wipe data or change passwords.", dangerous: true },
  { id: "pro.security.vpn", label: "Network firewall", description: "Block network access of selected apps with a local VPN. Android asks for your consent and shows the VPN key icon.", dangerous: true },
  { id: "pro.security.biometric", label: "Ask for biometric confirmation", description: "Show the fingerprint, face or screen-lock prompt and report the result.", dangerous: true },
  { id: "pro.hardware", label: "Hardware access", description: "Bluetooth LE scan, connect and advertise, Wi-Fi scan, NFC status, USB devices, companion devices and CPU wake lock. Each also needs its own Android permission.", dangerous: true },
  { id: "pro.storage.picker", label: "File and folder picker", description: "Open the Android picker and access only the files or folders you choose.", dangerous: true },
  { id: "pro.files.write", label: "Write files outside Gratux Pro", description: "Copy files from the Gratux Pro home into documents or folders you picked, and save them into Pictures, Movies or Music.", dangerous: true },
  { id: "pro.files.share", label: "Share and open files", description: "Send files from the Gratux Pro home to other apps through the Android share sheet or open them in another app.", dangerous: true },
  { id: "pro.engine.run", label: "Run Kotlin engine scripts", description: "Compile and run Kotlin code inside Gratux Pro with the app's own Android privileges. Every script also needs your approval.", dangerous: true },
  { id: "pro.engine.manage", label: "Manage engine modules", description: "Install, enable, disable and remove Kotlin engine modules and the engine toolchain.", dangerous: true },
  { id: "pro.ui", label: "Show native screens", description: "Show native Android screens, dialogs and toasts built from your extension code, and ask Android for camera, microphone or media permissions (Android still asks you).", dangerous: true },
  { id: "pro.ui.media", label: "Play video and audio", description: "Play video from https links and from files you pick, inside native screens (Media3).", dangerous: true },
];

const PERMISSION_BY_ID = new Map([...PERMISSIONS, ...PRO_PERMISSIONS].map((p) => [p.id, p]));
export const isKnownPermission = (id: string) => PERMISSION_BY_ID.has(id);
export const permissionSpec = (id: string) => PERMISSION_BY_ID.get(id);
export const permissionLabel = (id: string) => PERMISSION_BY_ID.get(id)?.label ?? id;
/** Unknown permissions count as dangerous, like Permissions.dangerOf. */
export const permissionIsDangerous = (id: string) => PERMISSION_BY_ID.get(id)?.dangerous ?? true;

// -------------------------------------------------------------------- semver

const SEMVER = /^(\d+)\.(\d+)\.(\d+)(-[0-9A-Za-z.-]+)?$/;

export const isValidVersion = (v: string) => SEMVER.test(v.trim());

export function parseVersion(v: string): [number, number, number] | null {
  const m = SEMVER.exec(v.trim().replace(/^v/, ""));
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

/** Same as Versions.compare: pre-release tags are ignored, unparsable input compares equal. */
export function compareVersions(a: string, b: string): number {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  if (!pa || !pb) return 0;
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] < pb[i] ? -1 : 1;
  return 0;
}

export function satisfies(version: string, range: string): boolean {
  const r = range.trim();
  if (r === "" || r === "*" || r === "x") return true;
  const legacy = version.split(".")[0] === SDK_VERSION.split(".")[0];
  return r.split("||").map((s) => s.trim()).some((alt) => satisfiesSingle(version, alt) || (legacy && satisfiesSingle(LEGACY_SDK_VERSION, alt)));
}

function satisfiesSingle(version: string, range: string): boolean {
  const parts = range.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return true;
  return parts.every((part) => {
    if (part.startsWith(">=")) return compareVersions(version, part.slice(2)) >= 0;
    if (part.startsWith("<=")) return compareVersions(version, part.slice(2)) <= 0;
    if (part.startsWith(">")) return compareVersions(version, part.slice(1)) > 0;
    if (part.startsWith("<")) return compareVersions(version, part.slice(1)) < 0;
    if (part.startsWith("^")) {
      const base = parseVersion(part.slice(1));
      if (!base) return false;
      const upper = base[0] > 0 ? `${base[0] + 1}.0.0` : `0.${base[1] + 1}.0`;
      return compareVersions(version, base.join(".")) >= 0 && compareVersions(version, upper) < 0;
    }
    if (part.startsWith("~")) {
      const base = parseVersion(part.slice(1));
      if (!base) return false;
      const upper = `${base[0]}.${base[1] + 1}.0`;
      return compareVersions(version, base.join(".")) >= 0 && compareVersions(version, upper) < 0;
    }
    return compareVersions(version, part) === 0;
  });
}

// ------------------------------------------------------------------ manifest

export const MENU_LOCATIONS = new Set(["editor/title", "editor/context", "explorer/context", "terminal/title", "commandPalette"]);

const SUPPORTED_ACTIVATION =
  /^(onStartupFinished|onCommand:.+|onLanguage:.+|onView:.+|onTerminal:.+|onFileSystem:.+|workspaceContains:.+|onDebug|onUri)$/;

export interface ParsedManifest {
  schemaVersion: number;
  id: string;
  name: string;
  version: string;
  publisher: string;
  description: string;
  main: string;
  type: ExtensionKind;
  engines: Record<string, string>;
  permissions: string[];
  activationEvents: string[];
  dependencies: string[];
  /** `platform.arch`, lowercase Termux names. Empty means "any architecture". */
  supportedArchitectures: string[];
  /** Listing metadata optionally embedded in the manifest (used by the bundled samples). */
  categories: string[];
  license: string;
  repository: string;
  icon: string;
  longDescription: string;
  /** type !== declarative and main is set: the package must contain the entry file. */
  hasCode: boolean;
}

export type ManifestResult =
  | { ok: true; manifest: ParsedManifest; warnings: string[] }
  | { ok: false; errors: string[] };

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, fallback = ""): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : fallback);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** Mirrors ManifestParser.parse(JSONObject, File): the same checks and the same messages. */
export function validateManifest(raw: unknown): ManifestResult {
  if (!isObj(raw)) return { ok: false, errors: ["gratux.json must be a JSON object"] };
  const errors: string[] = [];
  const warnings: string[] = [];

  const schemaVersion = typeof raw.schemaVersion === "number" ? Math.trunc(raw.schemaVersion) : 1;
  if (schemaVersion > MANIFEST_SCHEMA_VERSION) {
    errors.push(`Manifest schema ${schemaVersion} is newer than supported (${MANIFEST_SCHEMA_VERSION})`);
  }

  const id = str(raw.id).trim();
  if (!id) errors.push("id is required");
  else if (id.length > MAX_ID_LENGTH) errors.push(`id is longer than ${MAX_ID_LENGTH} characters`);
  else if (!ID_PATTERN.test(id)) errors.push(`id '${id}' must look like 'publisher.name' (lowercase letters, digits, '-' and one '.')`);
  else if (RESERVED_IDS.has(id)) errors.push(`Invalid extension id '${id}'`);

  const name = str(raw.name).trim();
  if (!name) errors.push("name is required");

  const version = str(raw.version).trim();
  if (!version) errors.push("version is required");
  else if (!isValidVersion(version)) errors.push(`version '${version}' is not semver (x.y.z)`);

  const publisher = str(raw.publisher).trim() || id.split(".")[0] || "";
  if (!publisher) errors.push("publisher is required");

  const description = str(raw.description);

  let type: ExtensionKind = "typescript";
  switch (str(raw.type).toLowerCase()) {
    case "":
    case "typescript":
    case "ts":
      type = "typescript";
      break;
    case "javascript":
    case "js":
      type = "javascript";
      break;
    case "declarative":
    case "manifest":
      type = "declarative";
      break;
    default:
      errors.push("type must be one of typescript, javascript, declarative");
      type = "javascript";
  }

  let main = str(raw.main).trim();
  if (!main && type !== "declarative") main = "dist/extension.js";
  if (main.includes("..")) errors.push("main must stay inside the extension folder");
  if (type !== "declarative" && !main) errors.push("main is required");

  const engines: Record<string, string> = {};
  if (isObj(raw.engines)) for (const [k, v] of Object.entries(raw.engines)) engines[k] = str(v);
  const range = engines.gratux;
  if (!range || !range.trim()) warnings.push("engines.gratux is missing; compatibility is not enforced");
  else if (!satisfies(SDK_VERSION, range)) errors.push(`requires Gratux SDK ${range}, this build provides ${SDK_VERSION}`);

  const permissions: string[] = [];
  for (const p of arr(raw.permissions)) {
    const permission = str(p).trim();
    if (!permission) continue;
    if (!isKnownPermission(permission)) errors.push(`unknown permission '${permission}'`);
    else if (!permissions.includes(permission)) permissions.push(permission);
  }
  // pro.* permissions only work in Gratux Pro: tell the author to say so in the manifest.
  if (permissions.some((p) => p.startsWith("pro.")) && !engines["gratux-pro"]?.trim()) {
    warnings.push("uses pro.* permissions: add engines['gratux-pro'] (e.g. \"^1.0.0\") so Gratux Pro can check compatibility");
  }

  const activationEvents: string[] = [];
  for (const e of arr(raw.activationEvents)) {
    const event = str(e).trim();
    if (event && !activationEvents.includes(event)) activationEvents.push(event);
  }
  if (type !== "declarative" && activationEvents.length === 0) activationEvents.push("onStartupFinished");
  for (const event of activationEvents) {
    if (event !== "*" && !SUPPORTED_ACTIVATION.test(event)) warnings.push(`unsupported activation event '${event}'`);
  }

  const dependencies = arr(raw.dependencies).map((d) => str(d).trim()).filter(Boolean);

  // Mirrors ExtensionInstaller: the app compares platform.arch with the device's
  // Termux architecture at install time. Rejecting unknown names here would make
  // the marketplace stricter than the app, so they are only reported.
  const supportedArchitectures: string[] = [];
  if (isObj(raw.platform)) {
    for (const value of arr(raw.platform.arch)) {
      const arch = str(value).trim().toLowerCase();
      if (arch && !supportedArchitectures.includes(arch)) supportedArchitectures.push(arch);
    }
  }
  for (const arch of supportedArchitectures) {
    if (!SUPPORTED_ARCHITECTURES.has(arch)) warnings.push(`unknown platform.arch '${arch}' (expected aarch64, arm, x86_64 or i686)`);
  }

  // Optional listing metadata. The app ignores these manifest fields, but the
  // bundled registry generator and marketplace use them when creating a listing.
  const categories = normalizeCategories(raw.categories);
  const license = str(raw.license).trim();
  const repository = str(raw.repository).trim();
  const icon = str(raw.icon).trim();
  const longDescription = str(raw.longDescription).trim();

  validateContributions(raw.contributes, errors, warnings);

  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    warnings,
    manifest: {
      schemaVersion,
      id,
      name,
      version,
      publisher,
      description,
      main,
      type,
      engines,
      permissions,
      activationEvents,
      dependencies,
      supportedArchitectures,
      categories,
      license,
      repository,
      icon,
      longDescription,
      hasCode: type !== "declarative" && main !== "",
    },
  };
}

function validateContributions(value: unknown, errors: string[], warnings: string[]) {
  if (!isObj(value)) return;
  const c = value;

  arr(c.commands).forEach((item, i) => {
    if (!isObj(item)) return;
    if (!str(item.id).trim()) errors.push(`contributes.commands[${i}].id is required`);
  });

  arr(c.keybindings).forEach((item, i) => {
    if (!isObj(item)) return;
    if (!str(item.key).trim() || !str(item.command).trim()) errors.push(`contributes.keybindings[${i}] needs key and command`);
  });

  arr(c.menus).forEach((item, i) => {
    if (!isObj(item)) return;
    if (!str(item.command).trim()) errors.push(`contributes.menus[${i}].command is required`);
    else if (!MENU_LOCATIONS.has(str(item.location).trim())) {
      errors.push(`contributes.menus[${i}] has unknown location '${str(item.location).trim()}'`);
    }
  });

  arr(c.views).forEach((item, i) => {
    if (!isObj(item)) return;
    if (!str(item.id).trim()) {
      errors.push(`contributes.views[${i}].id is required`);
      return;
    }
    const location = str(item.location, "sidebar").trim();
    if (location !== "sidebar" && location !== "panel") errors.push(`contributes.views[${i}].location must be sidebar or panel`);
  });

  arr(c.languages).forEach((item, i) => {
    if (!isObj(item)) return; // legacy ["js", "ts"] form
    if (!str(item.id).trim()) errors.push(`contributes.languages[${i}].id is required`);
  });

  arr(c.languageServers).forEach((item, i) => {
    if (!isObj(item)) return;
    if (!str(item.id).trim() || !str(item.command).trim()) errors.push(`contributes.languageServers[${i}] needs id and command`);
  });

  if ("grammars" in c) warnings.push("contributes.grammars is not supported yet (syntax highlighting is built in)");
}

// ------------------------------------------------------------------- helpers

export const CATEGORY_SUGGESTIONS = [
  "Editing", "Languages", "Themes", "Snippets", "AI", "Git", "Productivity", "Tools", "Terminal",
  "Formatters", "Linters", "UI", "Navigation", "Utility", "Other",
];

export function normalizeCategories(input: unknown): string[] {
  const list = Array.isArray(input) ? input : typeof input === "string" ? input.split(",") : [];
  const out: string[] = [];
  for (const item of list) {
    const c = String(item).trim().slice(0, 40);
    if (c && !out.includes(c)) out.push(c);
  }
  return out.slice(0, 8);
}
