import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "SDK reference",
  description:
    "Reference for the Gratux native SDK: manifest fields, API modules, built-in IDE commands, packaging, limits and the security model.",
};

const manifestFields: [string, string, string][] = [
  ["schemaVersion", "no", "1 (current)."],
  ["id", "yes", "publisher.name: lowercase letters, digits, - and ."],
  ["name, version, publisher", "yes", "version is semver."],
  ["description, license, repository, icon", "no", "Registry and UI metadata."],
  ["type", "no", "typescript (default), javascript or declarative."],
  ["main", "code extensions", "Defaults to dist/extension.js. Must stay inside the package."],
  ["engines.gratux", "recommended", "Range checked against SDK 2.0.0 (*, ^, ~, >=, <=, >, <). ^1.0.0 is still accepted."],
  ["engines.gratux-pro", "Pro only", "Range checked against the Gratux Pro version. Needed with pro.* permissions."],
  ["permissions", "no", "Every call is checked against this list. See the Permissions section of the SDK guide."],
  ["activationEvents", "no", "onStartupFinished, onCommand:..., onLanguage:..., onView:..., or *."],
  ["contributes", "no", "commands, keybindings, menus, views, languages, languageServers, configuration, snippets, themes."],
  ["contributes.views[].size", "no", "Floating window size in dp: width, height, minWidth, minHeight. The user can still resize it."],
  ["platform.arch", "no", "Restrict to aarch64, arm, x86_64 or i686."],
];

const apiModules: [string, string][] = [
  ["commands", "Register and unregister commands, run contributed and built-in commands, list them, onDidExecuteCommand."],
  ["window", "Status bar items, messages, quick picks, input boxes, custom dialogs, progress, output and log channels, WebView views with package assets, showView, setExtensionDetails and clearExtensionDetails."],
  ["workspace", "Root and folders, findFiles, relativePath, openFile, saveAll, watchers for creation, change and deletion, configuration."],
  ["fs", "Text and binary reads, write, exists, stat, list, create, delete, rename, copy. Sandboxed to the workspace."],
  ["editor", "Active document snapshot, selection, insert, replace, applyEdits, setSelection, reveal, save, find, replaceAll, line decorations, document, selection and save events."],
  ["languages", "Register languages and completion, hover, definition, reference, formatting, code action and symbol providers; diagnostics."],
  ["lsp", "Register, start and stop language servers installed in the prefix; status."],
  ["terminal", "Real PTY sessions: create, show, sendText, execute, read, resize, close, list, profiles, events."],
  ["network", "fetch over native HTTP, cancelAll, createWebSocket."],
  ["storage", "Per-extension key/value store; secrets are encrypted with an Android Keystore key."],
  ["config", "Global and workspace settings, update, change events."],
  ["android", "Notifications, clipboard, share, open URL, device info, document picker, text and binary document reads, lifecycle events."],
  ["ai", "Providers, models, one-shot requests, real streaming with cancellation."],
  ["env", "App and SDK version, architecture, prefix, home, workspace."],
  ["permissions", "check, getGranted, getDeclared, request, onDidChange."],
  ["pro", "Gratux Pro only. See the Pro API page."],
];

const builtinCommands: [string, string, string][] = [
  ["gratux.save, gratux.run", "none", "Save or run the active file."],
  ["gratux.openFile", "absolute path", "Open a file in the editor."],
  ["gratux.toggleExplorer", "none", "Show or hide the file explorer."],
  ["gratux.setFontSize", "number 8 to 32", "Set the editor font size."],
  ["gratux.newTerminal, gratux.toggleTerminal", "none", "Terminal panel."],
  ["gratux.togglePreview, gratux.openPreview, gratux.setPreviewUrl, gratux.closePreview", "optional address", "Preview panel."],
  ["gratux.showExtensions, gratux.showPackages, gratux.showGit, gratux.showLanguageServers, gratux.showMenu", "none", "Open that screen."],
  ["gratux.toggleQuickBar, gratux.commandPalette", "none", "Quick bar and command palette."],
  ["gratux.ai.chat, gratux.ai.agent", "none", "AI panel."],
  ["gratux.sshConnect, gratux.sshMenu, gratux.sshDisconnect", "none", "SSH dialogs and disconnect."],
];

const surfaces: string[] = [
  "Status bar items are not drawn in a bottom bar. They appear in the extension's floating widget and on its card in the Installed list.",
  "The floating bubble can show one value from your status text. Separate values with a middle dot (·) and the user can pick which one to show.",
  "Icon codes in status text: $(note), $(file), $(search), $(check), $(warning), $(error), $(info), $(gear), $(play) and $(sync). Other codes are dropped.",
  "window.setExtensionDetails shows your own rows (at most 20) and buttons (at most 8) on the extension's card and widget. A row with a command is tappable. Each call replaces the earlier details.",
];

const limits: string[] = [
  "Single-document editor: no tabs, groups or splits, so there are no multi-document editing APIs.",
  "Decorations are line-level CSS classes (error, warning, info, highlight), not inline widgets or hover cards. Multi-cursor writes are not exposed.",
  "editor.find is programmatic. There is no built-in interactive find and replace UI.",
  "Language provider registration is stored and used for diagnostics. Dispatching completion, hover, definition, reference, formatting, code actions and symbols to the editor UI is not wired yet (planned with the LSP bridge).",
  "LSP servers must be executables installed in the Gratux prefix. Extensions cannot host their own LSP transport or a semantic-token provider.",
  "WebSocket support is real, but the host shares one JS sandbox: extensions are isolated by token and permission checks, not by V8 isolates.",
  "WebView views render in floating windows. Package-local JS, CSS and images load through webview.asWebviewUri; remote page and resource loads need the network.request permission. HTML video supports native fullscreen. Browser and PDF-reader extensions can be built as WebView apps (PDF.js can be bundled as an asset).",
  "fs.readFileBytes and android.readDocumentBytes return Uint8Array data. One native binary read is limited to 16 MB.",
  "No VS Code, VSIX or Open VSX compatibility. The manifest and API are Gratux-native.",
];

const security: string[] = [
  "Each extension gets a random per-session token. Kotlin resolves the token to the extension id, so a page cannot impersonate another extension.",
  "Every bridge call goes through the PERMISSIONS table (method to permission). Both the declared permission and the user's grant are required. Dangerous permissions can be revoked per extension.",
  "Packages are never executed during install. The hash is computed on the bytes that were actually received.",
  "Secrets are encrypted with an AES/GCM key stored in the Android Keystore.",
  "This is still in-process JavaScript: a hostile extension with filesystem.unrestricted, terminal.execute or network.request can do what those permissions allow. Install extensions you trust. Permissions are the security boundary.",
];

export default function SdkReference() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">GRATUX NATIVE SDK</p>
        <h1>SDK reference</h1>
        <p>
          Lookup tables for extension authors. For a first extension, start with the{" "}
          <Link href="/docs">SDK guide</Link>.
        </p>
      </section>

      <nav className="docs-toc" aria-label="Reference sections">
        <a href="#manifest">Manifest fields</a>
        <a href="#api">API modules</a>
        <a href="#builtin">Built-in commands</a>
        <a href="#surfaces">Widgets and status</a>
        <a href="#package">Packaging and registry</a>
        <a href="#limits">Limits</a>
        <a href="#security">Security model</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#manifest">Manifest fields</a>
          <a href="#api">API modules</a>
          <a href="#builtin">Built-in commands</a>
          <a href="#surfaces">Widgets and status</a>
          <a href="#package">Packaging and registry</a>
          <a href="#limits">Limits</a>
          <a href="#security">Security model</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="manifest">
            <h2>Manifest fields</h2>
            <p>
              The manifest is <code>gratux.json</code> at the root of the package. The authoritative validation lives in
              the Android app (<code>ExtensionManifest.kt</code>); the SDK types mirror it for editor autocomplete, and{" "}
              <code>npm run validate -- &lt;dir&gt;</code> checks an unpacked extension.
            </p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Field</th><th>Required</th><th>Notes</th></tr>
                </thead>
                <tbody>
                  {manifestFields.map(([field, required, note]) => (
                    <tr key={field}>
                      <td><code>{field}</code></td>
                      <td>{required}</td>
                      <td>{note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="docs-section" id="api">
            <h2>API modules</h2>
            <p>
              Import them from <code>@gratux/sdk</code>. Every call is checked against the extension&apos;s permissions.
            </p>
            <div className="docs-api-list">
              {apiModules.map(([name, text]) => (
                <div className="docs-api-item" key={name}>
                  <code>{name}</code>
                  <p>{text}</p>
                </div>
              ))}
            </div>
            <p>
              Full TypeScript interfaces:{" "}
              <a href="https://github.com/PanditSiddharth/gratux-sdk/tree/main/src">SDK source</a>. Working{" "}
              <a href="https://github.com/PanditSiddharth/gratux-sdk/tree/main/samples">samples</a>: Word Count, TODO
              Tree, JSON Tools, Quick Runner and Project Dashboard. Starter templates:{" "}
              <a href="https://github.com/PanditSiddharth/gratux-sdk/tree/main/templates">basic and webview</a>.
            </p>
          </section>

          <section className="docs-section" id="builtin">
            <h2>Built-in commands</h2>
            <p>
              Run them with <code>commands.executeCommand</code>. The <code>BuiltinCommandId</code> type in the SDK lists
              all of them.
            </p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Command</th><th>Argument</th><th>Does</th></tr>
                </thead>
                <tbody>
                  {builtinCommands.map(([command, arg, does]) => (
                    <tr key={command}>
                      <td><code>{command}</code></td>
                      <td>{arg}</td>
                      <td>{does}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <pre className="docs-code"><code>{`import { commands, terminal } from "@gratux/sdk";

await commands.executeCommand("gratux.setFontSize", 18);
await commands.executeCommand("gratux.showGit");

// Git and SSH have no API module of their own. Run them in a terminal session
// (needs the terminal permissions). With an SSH folder open, new terminals
// log in to the server.
const t = terminal.createTerminal({ name: "git status" });
await t.execute("git status");`}</code></pre>
          </section>

          <section className="docs-section" id="surfaces">
            <h2>Floating widgets and status</h2>
            <ul>
              {surfaces.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p>
              How users turn widgets on and move them is in the <Link href="/docs/ide#floating">IDE guide</Link>.
            </p>
          </section>

          <section className="docs-section" id="package">
            <h2>Packaging and registry</h2>
            <ul>
              <li>Package format: a ZIP renamed to <code>.gxpkg</code>, with the manifest at the root (or inside one wrapper folder).</li>
              <li>The installer verifies the SHA-256, blocks zip-slip, validates the manifest, checks <code>platform.arch</code>, installs atomically and rolls back on failure.</li>
              <li>The bundled catalogue is <code>app/src/main/assets/extensions/registry.json</code> with <code>asset:extensions/&lt;id&gt;.gxpkg</code> locations. It is read through <code>ExtensionRegistryProvider</code>, so a remote marketplace can replace it without touching the installer or the UI.</li>
              <li><code>npm run build:assets</code> rebuilds the host bundle, all samples and <code>registry.json</code>.</li>
            </ul>
            <p>
              Step-by-step packaging and submitting is in the <Link href="/docs#package">SDK guide</Link>.
            </p>
          </section>

          <section className="docs-section" id="limits">
            <h2>Limits and unsupported features (v1)</h2>
            <ul>
              {limits.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>

          <section className="docs-section" id="security">
            <h2>Security model</h2>
            <ul>
              {security.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p>
              Using the IDE (Git, SSH, quick bar, settings)? See the <Link href="/docs/ide">IDE guide</Link>. Writing
              for Gratux Pro? See <Link href="/docs/pro">Gratux Pro</Link>.
            </p>
          </section>
        </article>
      </div>

      <footer>
        Gratux Marketplace · <Link href="/">Extensions</Link> · <Link href="/docs">SDK guide</Link> ·{" "}
        <Link href="/docs/pro">Gratux Pro</Link> · <Link href="/docs/cli">Commands</Link>
      </footer>
    </main>
  );
}
