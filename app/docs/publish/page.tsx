import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Build and publish",
  description: "Build a .gxpkg package and publish a Gratux extension.",
};

export default function DocPage() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">GRATUX NATIVE SDK</p>
        <h1>Build and publish</h1>
        <p>
          Package your extension, install it and submit it.
        </p>
      </section>

      <nav className="docs-toc" aria-label="On this page">
        <a href="#package">Build and publish</a>
        <a href="#runtime">Runtime and compatibility</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#package">Build and publish</a>
          <a href="#runtime">Runtime and compatibility</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="package">
            <h2>Build and publish</h2>
            <p>
              A <code>.gxpkg</code> file is your extension, ready to install. Run this in your extension folder to
              create it:
            </p>
            <pre className="docs-code"><code>{`npx gratux-build`}</code></pre>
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
              <Link href="/docs/reference/limits">SDK reference</Link>.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
