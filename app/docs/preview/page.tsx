import Link from "next/link";

export const metadata = {
  title: "Preview Panel",
  description: "Development tool for testing HTML/CSS/JS extensions with device emulation.",
};

export default function PreviewPanelDocs() {
  return (
    <main className="container page docs-page">
      <nav className="docs-toc" aria-label="SDK documentation sections">
        <Link href="/docs">← Back to SDK Docs</Link>
        <a href="#overview">Overview</a>
        <a href="#commands">Commands</a>
        <a href="#device-emulation">Device Emulation</a>
        <a href="#usage">Usage</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#overview">Overview</a>
          <a href="#commands">Commands</a>
          <a href="#device-emulation">Device Emulation</a>
          <a href="#usage">Usage</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="overview">
            <h2>Preview Panel Overview</h2>
            <p>
              The Preview Panel is a development tool built into Gratux for testing
              HTML, CSS, and JavaScript extensions. It provides an in-app browser
              with device emulation, allowing extension authors to preview their work
              without leaving the IDE.
            </p>
            <p>
              The Preview Panel is controlled via the <code>gratux preview</code>
              terminal command and is not part of the extension SDK API. It uses
              device viewport settings to ensure accurate rendering across different
              screen sizes.
            </p>
            <div className="notice ok">
              <strong>Note:</strong> The Preview Panel is intended for development
              purposes only. It is not meant to be called from extension code.
            </div>
          </section>

          <section className="docs-section" id="commands">
            <h2>Terminal Commands</h2>
            <p>
              The Preview Panel is controlled through the following terminal commands:
            </p>
            <div className="docs-code"><code>{`gratux preview toggle       # Toggle preview visibility
gratux preview open [<url>]  # Open preview (default: localhost:3000)
gratux preview url <url>     # Open preview at specific URL
gratux preview close         # Close the preview panel
gratux preview fullscreen    # Toggle fullscreen mode`}</code></div>
            <p>
              When opening without a specific URL, the preview will:
            </p>
            <ul>
              <li>First check for a running development server on common ports (3000, 5173, 8080, etc.)</li>
              <li>Fall back to Gratux's built-in static file server if no dev server is found</li>
            </ul>
          </section>

          <section className="docs-section" id="device-emulation">
            <h2>Device Emulation</h2>
            <p>
              The Preview Panel includes device emulation features:
            </p>
            <table>
              <thead>
                <tr>
                  <th>Device Type</th>
                  <th>Viewport Size (px)</th>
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
            <p>
              Use the toolbar buttons to switch between device types and rotate
              between portrait and landscape orientations. The preview automatically
              scales to fit the panel while maintaining aspect ratio.
            </p>
          </section>

          <section className="docs-section" id="usage">
            <h2>Usage for Extension Authors</h2>
            <p>
              Preview the most common workflow for extension authors:
            </p>
            <ol>
              <li>
                Build your extension with <code>npm run build</code> or similar
              </li>
              <li>
                Run your development server (e.g., <code>npm run dev</code> for Vite,
                Next.js, or CRA)
              </li>
              <li>
                In another terminal, run <code>gratux preview open</code> to open
                the preview panel
              </li>
              <li>
                Make changes to your HTML/CSS/JS; the preview will auto-reload
                when the dev server pushes updates
              </li>
              <li>
                When finished, run <code>gratux preview close</code> or use the
                close button in the preview toolbar
              </li>
            </ol>
            <p>
              The preview toolbar includes: device type selector, rotation toggle,
              zoom scale indicator, URL dialog, refresh button, fullscreen toggle,
              and close button.
            </p>

            <h3>Quick Port Buttons</h3>
            <p>
              The "Open URL" dialog includes quick links for common development
              server ports:
            </p>
            <div className="docs-code"><code>{`3000   # Vite / Create React App / Next.js
5173   # SvelteKit
8000   # Flask / Python http.server
8080   # Angular / Java default`}</code></div>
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