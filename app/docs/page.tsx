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
        <a href="#quickstart">Quick start</a>
        <a href="#map">All documentation</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#quickstart">Quick start</a>
          <a href="#map">All documentation</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="quickstart">
            <h2>Quick start: your first extension</h2>
            <p>
              An extension is two files in a zip: <code>gratux.json</code> (name and permissions) and{" "}
              <code>dist/extension.js</code> (your code). You need Node.js 22 or newer. In the Gratux
              terminal, install it with <code>pkg install nodejs</code>.
            </p>
            <h3>1. Make a folder</h3>
            <pre className="docs-code"><code>{`mkdir -p my-first/src && cd my-first
npm init -y
npm install --save-dev @gratux/sdk`}</code></pre>
            <h3>2. Create gratux.json</h3>
            <pre className="docs-code"><code>{`{
  "schemaVersion": 1,
  "id": "yourname.hello",
  "name": "Hello",
  "version": "1.0.0",
  "publisher": "yourname",
  "type": "typescript",
  "main": "dist/extension.js",
  "engines": { "gratux": "^1.0.0" },
  "permissions": ["commands.register", "ui.notifications"],
  "activationEvents": ["onCommand:hello.run"],
  "contributes": {
    "commands": [{ "id": "hello.run", "title": "Hello: Greet" }]
  }
}`}</code></pre>
            <h3>3. Create src/extension.ts</h3>
            <pre className="docs-code"><code>{`import { commands, window } from "@gratux/sdk";

export function activate(): void {
  commands.registerCommand("hello.run", () =>
    window.showInformationMessage("Hello from my first extension!"),
  );
}`}</code></pre>
            <h3>4. Build</h3>
            <pre className="docs-code"><code>{`npx gratux-build`}</code></pre>
            <p>
              This checks your extension and creates <code>yourname.hello-1.0.0.gxpkg</code>.
            </p>
            <h3>5. Install and run</h3>
            <p>
              In Gratux open <strong>Extensions → Install from file</strong>, pick the <code>.gxpkg</code> file, then run{" "}
              <strong>Hello: Greet</strong> from the command palette.
            </p>
          </section>

          <section className="docs-section" id="map">
            <h2>All documentation</h2>
            <p>
              Every topic has one page, and each fact is written on one page only. The bar at the top and the links
              under every page lead to all of them. New here? Start with the quick start above, then follow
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
        </article>
      </div>
    </main>
  );
}
