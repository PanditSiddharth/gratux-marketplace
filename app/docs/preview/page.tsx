import Link from "next/link";

export const metadata = {
  title: "Preview Panel",
  description: "Development tool for testing HTML/CSS/JS extensions with device emulation.",
};

export default function PreviewPanelDocs() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">DEVELOPMENT TOOL</p>
        <h1>Preview panel</h1>
        <p>
          An in-app browser with device emulation, so you can test HTML, CSS and JavaScript without leaving the IDE.
        </p>
      </section>

      <nav className="docs-toc" aria-label="Preview panel sections">
        <a href="#overview">Overview</a>
        <a href="#commands">Commands</a>
        <a href="#device-emulation">Device emulation</a>
        <a href="#usage">Usage</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#overview">Overview</a>
          <a href="#commands">Commands</a>
          <a href="#device-emulation">Device emulation</a>
          <a href="#usage">Usage</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="overview">
            <h2>Overview</h2>
            <p>
              The Preview Panel is controlled with the <code>gratux preview</code> terminal command and is not part of
              the extension SDK API. It uses device viewport settings to render accurately on different screen sizes.
            </p>
            <div className="notice ok">
              <strong>Note:</strong> The Preview Panel is for development only. It is not meant to be called from
              extension code. Extensions that need to open it can use the built-in preview commands listed in the{" "}
              <Link href="/docs/reference/api#builtin">SDK reference</Link>.
            </div>
          </section>

          <section className="docs-section" id="commands">
            <h2>Commands</h2>
            <p>
              Every <code>gratux preview</code> command (open a port or a file, toggle, reload, full screen, developer
              tools, device and rotation) is listed once, on the{" "}
              <Link href="/docs/cli#gratux-preview">Commands page</Link>.
            </p>
            <p>When you open the preview without an address, it will:</p>
            <ul>
              <li>First check for a running development server on common ports (3000, 5173, 8080, etc.)</li>
              <li>Fall back to Gratux&apos;s built-in static file server if no dev server is found</li>
            </ul>
          </section>

          <section className="docs-section" id="device-emulation">
            <h2>Device emulation</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Device type</th>
                    <th>Viewport size (px)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Mobile (iPhone SE)</td>
                    <td>375 × 667</td>
                  </tr>
                  <tr>
                    <td>Tablet (iPad)</td>
                    <td>768 × 1024</td>
                  </tr>
                  <tr>
                    <td>Desktop</td>
                    <td>1280 × 800</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              Use the toolbar buttons (or <code>gratux preview device</code> and <code>gratux preview rotate</code>) to
              switch device types and rotate between portrait and landscape. The preview scales to fit the panel while
              keeping the aspect ratio.
            </p>
          </section>

          <section className="docs-section" id="usage">
            <h2>Usage for extension authors</h2>
            <ol>
              <li>Build your extension with <code>npm run build</code> or similar.</li>
              <li>Run your development server (for example <code>npm run dev</code> for Vite, Next.js or CRA).</li>
              <li>In another terminal, run <code>gratux preview</code> to open the preview panel.</li>
              <li>Change your HTML, CSS or JS; the preview reloads when the dev server pushes updates.</li>
              <li>When you are finished, run <code>gratux preview close</code> or use the close button in the toolbar.</li>
            </ol>
            <p>
              The preview toolbar has: device type selector, rotation toggle, zoom scale indicator, URL dialog, refresh
              button, full screen toggle and close button. The URL dialog has quick links for common dev server ports:
            </p>
            <div className="docs-code"><code>{`3000   # Vite / Create React App / Next.js
5173   # SvelteKit
8000   # Flask / Python http.server
8080   # Angular / Java default`}</code></div>
          </section>
        </article>
      </div>
    </main>
  );
}
