import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "SDK Documentation",
  description: "Build, validate, and publish native Gratux extensions with the TypeScript SDK.",
};

const apiGroups = [
  ["commands", "Register and execute commands; observe command events."],
  ["window", "Messages, quick picks, dialogs, status bar, output channels, and WebView views."],
  ["workspace and fs", "Workspace files, file watchers, and sandboxed text or binary file operations."],
  ["editor", "Read the active document, edit text, manage selections, and subscribe to editor events."],
  ["languages and lsp", "Register language features and manage language servers installed in Gratux."],
  ["terminal", "Create and control real terminal sessions, including input, output, resize, and lifecycle."],
  ["network", "Make HTTP requests and open WebSockets, subject to declared permissions."],
  ["storage and config", "Persist extension state, secrets, and global or workspace settings."],
  ["android", "Use supported device APIs such as document picking, clipboard, sharing, and notifications."],
  ["ai", "Query configured AI providers and receive streaming responses."],
  ["permissions", "Check, inspect, request, and observe permission grants."],
];

export default function SdkDocs() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">GRATUX NATIVE SDK</p>
        <h1>Build extensions for Gratux</h1>
        <p>
          Create native Gratux extensions with TypeScript or JavaScript. The SDK
          connects your extension to the Android app through a permission-checked runtime.
        </p>
        <div className="row">
          <a
            className="btn"
            href="https://github.com/PanditSiddharth/gratux-sdk"
            target="_blank"
            rel="noreferrer"
          >
            SDK source on GitHub
          </a>
          <Link className="btn ghost" href="/submit">Publish an extension</Link>
        </div>
      </section>

      <nav className="docs-toc" aria-label="SDK documentation sections">
        <a href="#quickstart">Quick start</a>
        <a href="#manifest">Manifest</a>
        <a href="#permissions">Permissions</a>
        <a href="#api">API overview</a>
        <a href="/docs/preview">Preview Panel</a>
        <a href="#package">Build and publish</a>
        <a href="#builtin-commands">Built-in commands</a>
        <a href="/docs/ide">IDE guide</a>
        <a href="/docs/pro">Gratux Pro and engine</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#quickstart">Quick start</a>
          <a href="#manifest">Extension manifest</a>
          <a href="#permissions">Permissions</a>
          <a href="#api">API overview</a>
          <a href="/docs/preview">Preview Panel</a>
          <a href="#package">Build and publish</a>
          <a href="#builtin-commands">Built-in commands</a>
          <a href="#runtime">Runtime and compatibility</a>
          <a href="/docs/ide">IDE guide</a>
          <a href="/docs/pro">Gratux Pro and engine</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="quickstart">
            <h2>Quick start</h2>
            <p>
              Install the published SDK in your extension project for TypeScript types
              and editor autocomplete:
            </p>
            <pre className="docs-code"><code>{`npm install --save-dev @gratux/sdk esbuild`}</code></pre>
            <p>
              The GitHub repository includes starter templates, a package validator,
              and working samples. Clone it if you want to build or contribute to the SDK:
            </p>
            <pre className="docs-code"><code>{`git clone https://github.com/PanditSiddharth/gratux-sdk.git
cd gratux-sdk
npm ci
npm run build`}</code></pre>
            <p>
              Start with <code>templates/basic</code>. Bundle your extension entry point
              with esbuild, keeping <code>@gratux/sdk</code> external so the Gratux app
              can provide its runtime API:
            </p>
            <pre className="docs-code"><code>{`npx esbuild templates/basic/src/extension.ts \\
  --bundle --format=cjs --platform=neutral \\
  --external:@gratux/sdk \\
  --outfile=templates/basic/dist/extension.js

node scripts/validate-extension.mjs templates/basic`}</code></pre>
            <p>A minimal command extension looks like this:</p>
            <pre className="docs-code"><code>{`import { commands, window } from "@gratux/sdk";
import type { ExtensionContext } from "@gratux/sdk";

export function activate(context: ExtensionContext): void {
  const command = commands.registerCommand("hello.run", () =>
    window.showInformationMessage("Hello from Gratux!"),
  );
  context.subscriptions.push(command);
}`}</code></pre>
          </section>

          <section className="docs-section" id="manifest">
            <h2>Extension manifest</h2>
            <p>
              Every package includes a <code>gratux.json</code> manifest. It declares
              the extension identity, entry point, activation events, permissions, and
              contributions shown by Gratux.
            </p>
            <pre className="docs-code"><code>{`{
  "schemaVersion": 1,
  "id": "acme.hello",
  "name": "Hello",
  "version": "1.0.0",
  "publisher": "acme",
  "type": "typescript",
  "main": "dist/extension.js",
  "engines": { "gratux": "^1.0.0" },
  "permissions": ["commands.register", "ui.notifications"],
  "activationEvents": ["onCommand:hello.run"],
  "contributes": {
    "commands": [
      { "id": "hello.run", "title": "Hello: Greet" }
    ]
  }
}`}</code></pre>
            <p>
              Common contributions include commands, keybindings, menus, views, file
              openers, languages, language servers, settings, snippets, and themes.
              The SDK repository's <a href="https://github.com/PanditSiddharth/gratux-sdk/blob/main/src/manifest.ts">manifest types</a>
              and validator document the supported shape.
            </p>
          </section>

          <section className="docs-section" id="permissions">
            <h2>Permissions</h2>
            <p>
              Request only the capabilities the extension needs. Declare them in
              <code>gratux.json</code>; Gratux checks requests against that declaration
              and the user's grants. Sensitive permissions can be requested when first
              needed, or explicitly from the extension:
            </p>
            <pre className="docs-code"><code>{`import { permissions } from "@gratux/sdk";

const allowed = await permissions.request("filesystem.read");
if (!allowed) {
  // Continue safely without file access.
}`}</code></pre>
            <p>
              Use <code>permissions.check</code>, <code>getGranted</code>, and
              <code>getDeclared</code> to inspect access, and
              <code>permissions.onDidChange</code> to react to grant changes. A denied
              request should be handled without assuming access.
            </p>
          </section>

          <section className="docs-section" id="api">
            <h2>API overview</h2>
            <p>
              Import APIs from <code>@gratux/sdk</code>. The SDK exposes Gratux-native
              capabilities; available operations are checked by the Android runtime.
            </p>
            <div className="docs-api-list">
              {apiGroups.map(([name, description]) => (
                <div className="docs-api-item" key={name}>
                  <code>{name}</code>
                  <p>{description}</p>
                </div>
              ))}
            </div>
            <p>
              For detailed TypeScript interfaces, see the{" "}
              <a href="https://github.com/PanditSiddharth/gratux-sdk/tree/main/src">
                SDK source API
              </a>{" "}
              and working{" "}
              <a href="https://github.com/PanditSiddharth/gratux-sdk/tree/main/samples">
                samples
              </a>.
            </p>
          </section>

          <section className="docs-section" id="package">
            <h2>Build and publish</h2>
            <p>
              A <code>.gxpkg</code> is a ZIP archive containing
              <code>gratux.json</code> and the bundled entry point. Keep both at the
              archive root:
            </p>
            <pre className="docs-code"><code>{`cd templates/basic
zip -r ../hello-gratux.gxpkg gratux.json dist`}</code></pre>
            <p>
              Install a package in Gratux from <strong>Extensions → Install from file</strong>,
              or submit it to this marketplace for review and publication.
            </p>
            <div className="row">
              <Link className="btn" href="/submit">Submit an extension</Link>
              <Link className="btn ghost" href="/">Browse extensions</Link>
            </div>
          </section>

          <section className="docs-section" id="dev-tools">
            <h2>Development tools</h2>
            <p>
              Gratux provides development tools to help you build extensions:
            </p>
            <div className="docs-api-list">
              <div className="docs-api-item">
                <Link href="/docs/preview">
                  <code>Preview Panel</code>
                </Link>
                <p>
                  Test HTML/CSS/JS extensions with device emulation and live reload.
                  Controlled via <code>gratux preview</code> commands in a terminal.
                </p>
              </div>
            </div>
          </section>

          <section className="docs-section" id="builtin-commands">
            <h2>Built-in commands</h2>
            <p>
              Extensions can control the IDE with <code>commands.executeCommand</code>. For
              example <code>gratux.showGit</code>, <code>gratux.showMenu</code>,
              <code>gratux.toggleExplorer</code>, <code>gratux.toggleQuickBar</code>,
              <code>gratux.showLanguageServers</code>, <code>gratux.sshConnect</code>,
              <code>gratux.sshMenu</code> and <code>gratux.sshDisconnect</code>. Commands that take
              an argument: <code>gratux.setFontSize</code> (8 to 32), <code>gratux.openFile</code>
              (absolute path) and <code>gratux.openPreview</code> (optional address).
            </p>
            <pre className="docs-code"><code>{`import { commands } from "@gratux/sdk";

await commands.executeCommand("gratux.setFontSize", 18);
await commands.executeCommand("gratux.showGit");`}</code></pre>
            <p>
              Git and SSH have no separate API module: run <code>git</code> in a terminal session
              with <code>terminal.createTerminal(...).execute(...)</code>. When an SSH folder is
              open, new terminals log in to the server. The full command list is the
              <code>BuiltinCommandId</code> type in the SDK.
            </p>
          </section>

          <section className="docs-section" id="runtime">
            <h2>Runtime and compatibility</h2>
            <div className="notice">
              Gratux extensions are not VS Code extensions: VSIX packages and the VS Code
              extension host are not supported. Use the Gratux manifest and
              <code>@gratux/sdk</code> APIs.
            </div>
            <p>
              Extension JavaScript runs in the Gratux host. Bridge calls are associated
              with the extension identity and checked for permissions. Packages are
              validated before installation; avoid requesting broad capabilities unless
              they are essential to your extension.
            </p>
            <p>
              Read the{" "}
              <a href="https://github.com/PanditSiddharth/gratux-sdk#readme">full SDK README</a>
              {" "}for scripts, templates, samples, security notes, and current API limits.
            </p>
          </section>
        </article>
      </div>

      <footer>
        Gratux Marketplace · <Link href="/">Extensions</Link> ·{" "}
        <a href="https://github.com/PanditSiddharth/gratux-sdk">SDK on GitHub</a>
      </footer>
    </main>
  );
}
