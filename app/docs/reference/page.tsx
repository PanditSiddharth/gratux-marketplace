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
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#manifest">Manifest fields</a>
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
        </article>
      </div>
    </main>
  );
}
