import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Manifest and permissions",
  description: "The gratux.json manifest and extension permissions.",
};

export default function DocPage() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">GRATUX NATIVE SDK</p>
        <h1>Manifest and permissions</h1>
        <p>
          How an extension describes itself and asks for access.
        </p>
      </section>

      <nav className="docs-toc" aria-label="On this page">
        <a href="#manifest">Extension manifest</a>
        <a href="#permissions">Permissions</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#manifest">Extension manifest</a>
          <a href="#permissions">Permissions</a>
        </aside>

        <article className="docs-content">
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
        </article>
      </div>
    </main>
  );
}
