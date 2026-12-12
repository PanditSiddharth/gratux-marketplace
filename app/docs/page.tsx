import type { Metadata } from "next";
import Link from "next/link";
import { DOCS, DOC_GROUPS, GROUP_INFO } from "./docs-map";

export const metadata: Metadata = {
  title: "SDK Documentation",
  description: "Build, validate, and publish native Gratux extensions with the TypeScript SDK.",
};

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
        <a href="#map">All documentation</a>
        <a href="#quickstart">Quick start</a>
        <a href="#manifest">Manifest</a>
        <a href="#permissions">Permissions</a>
        <a href="#package">Build and publish</a>
        <a href="#runtime">Runtime and compatibility</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#map">All documentation</a>
          <a href="#quickstart">Quick start</a>
          <a href="#manifest">Extension manifest</a>
          <a href="#permissions">Permissions</a>
          <a href="#package">Build and publish</a>
          <a href="#runtime">Runtime and compatibility</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="map">
            <h2>All documentation</h2>
            <p>
              Every topic has one page, and each fact is written on one page only. The bar at the top and the links
              under every page lead to all of them. New here? Start with the quick start below, then follow
              the pages of Build extensions in order.
            </p>
            {DOC_GROUPS.map((group) => (
              <div key={group}>
                <h3>{group}</h3>
                <p>{GROUP_INFO[group].blurb}</p>
                <div className="grid">
                  {DOCS.filter((d) => d.group === group && d.href !== "/docs").map((d) => (
                    <Link className="card" href={d.href} key={d.href}>
                      <h3>{d.title}</h3>
                      <p className="desc">{d.summary}</p>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </section>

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
            <p>
              What else can the SDK do? Every API module and every built-in IDE command is in the{" "}
              <Link href="/docs/reference#api">SDK reference</Link>. To see an HTML or WebView extension while you
              write it, use the <Link href="/docs/preview">Preview panel</Link>.
            </p>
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
              openers, languages, language servers, settings, snippets, and themes. Every
              field is listed in the <Link href="/docs/reference#manifest">SDK reference</Link>.
            </p>
          </section>

          <section className="docs-section" id="permissions">
            <h2>Permissions</h2>
            <p>
              Request only the capabilities the extension needs. Declare them in
              <code>gratux.json</code>; Gratux checks requests against that declaration
              and the user&apos;s grants. Sensitive permissions can be requested when first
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
            <p>
              Permissions that start with <code>pro.</code> exist only in Gratux Pro. See{" "}
              <Link href="/docs/pro#permissions">Gratux Pro permissions</Link>.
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
              they are essential to your extension. Current API limits and the security model are in the{" "}
              <Link href="/docs/reference#limits">SDK reference</Link>.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
