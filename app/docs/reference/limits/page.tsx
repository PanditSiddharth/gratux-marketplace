import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Limits and security",
  description: "Packaging, limits and security model of Gratux extensions.",
};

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

export default function DocPage() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">SDK REFERENCE</p>
        <h1>Limits and security</h1>
        <p>
          Packaging rules, what is not supported yet and the security model.
        </p>
      </section>

      <nav className="docs-toc" aria-label="On this page">
        <a href="#package">Packaging and registry</a>
        <a href="#limits">Limits</a>
        <a href="#security">Security model</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#package">Packaging and registry</a>
          <a href="#limits">Limits</a>
          <a href="#security">Security model</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="package">
            <h2>Packaging and registry</h2>
            <ul>
              <li>Package format: a ZIP renamed to <code>.gxpkg</code>, with the manifest at the root (or inside one wrapper folder).</li>
              <li>The installer verifies the SHA-256, blocks zip-slip, validates the manifest, checks <code>platform.arch</code>, installs atomically and rolls back on failure.</li>
              <li>The bundled catalogue is <code>app/src/main/assets/extensions/registry.json</code> with <code>asset:extensions/&lt;id&gt;.gxpkg</code> locations. It is read through <code>ExtensionRegistryProvider</code>, so a remote marketplace can replace it without touching the installer or the UI.</li>
              <li><code>npm run build:assets</code> in the SDK rebuilds the app&apos;s host bundle. <code>npm run build:examples</code> packs the examples.</li>
            </ul>
            <p>
              Step-by-step packaging and submitting is in the <Link href="/docs/publish">SDK guide</Link>.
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
    </main>
  );
}
