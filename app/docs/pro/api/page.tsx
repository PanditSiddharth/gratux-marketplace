import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "The gratux.pro API",
  description: "Basics of the gratux.pro extension API, with an example.",
};

export default function DocPage() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">GRATUX PRO</p>
        <h1>The gratux.pro API</h1>
        <p>
          What a Gratux Pro extension can do through <code>pro</code> from <code>@gratux/sdk</code>. The methods are on <Link href="/docs/pro/api/data">data and apps</Link> and <Link href="/docs/pro/api/device">device control</Link>.
        </p>
      </section>

      <nav className="docs-toc" aria-label="On this page">
        <a href="#basics">Basics</a>
        <a href="#example">Example</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#basics">Basics</a>
          <a href="#example">Example</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="basics">
            <h2>Basics</h2>
            <ul>
              <li>
                <code>pro</code> exists only in Gratux Pro. In the Play edition it is <code>undefined</code>, so check
                it before use if your extension also runs there.
              </li>
              <li>
                Most methods resolve to <code>{`{ ok: true, output: string }`}</code>, where <code>output</code> is the
                text the matching <Link href="/docs/cli/pro">pro command</Link> prints. Methods that return data (sms,
                calls, contacts, notifications, apps, device, permissions) return typed objects.
              </li>
              <li>
                A call is allowed only when: the extension declared the permission and the user granted it; the user has
                not denied it for this extension (<code>pro perm ext deny</code>) or for the app (
                <code>pro perm deny</code>); and Android itself granted the matching permission.
              </li>
              <li>
                A selector is <code>#n</code> (from <code>tree</code>), <code>id=</code>, <code>desc=</code>,{" "}
                <code>class=</code>, <code>text=</code> or plain text. Add <code>@N</code> for the N-th match, for example{" "}
                <code>text=Save@1</code>.
              </li>
              <li>
                Methods never take an output path. Screenshots, photos and recordings always land in the Gratux Pro
                captures folder and <code>output</code> says <code>saved &lt;path&gt;</code>.
              </li>
              <li>
                <code>options.limit</code> is 1 to 200 and defaults to 20.
              </li>
            </ul>
            <div className="notice">
              No <code>pro.engine</code> API exists. The Kotlin engine is started by the user from the terminal or by an
              enabled module, never by an extension. See <Link href="/docs/pro#engine">the engine section</Link>.
            </div>
          </section>

          <section className="docs-section" id="example">
            <h2>Example: open Wi-Fi settings and tap a row</h2>
            <pre className="docs-code"><code>{`{
  "id": "acme.wifi-helper",
  "name": "Wi-Fi helper",
  "version": "1.0.0",
  "publisher": "acme",
  "main": "dist/extension.js",
  "engines": { "gratux": "^1.0.0", "gratux-pro": "^1.0.0" },
  "permissions": ["commands.register", "pro.intent", "pro.access"],
  "activationEvents": ["onCommand:wifi.open"],
  "contributes": { "commands": [{ "id": "wifi.open", "title": "Wi-Fi: Open settings" }] }
}`}</code></pre>
            <pre className="docs-code"><code>{`import { commands, pro, window } from "@gratux/sdk";

export function activate(context) {
  context.subscriptions.push(
    commands.registerCommand("wifi.open", async () => {
      if (!pro) return window.showInformationMessage("This needs Gratux Pro.");
      await pro.intent.settings("wifi");
      await pro.access.wait("text=Wi-Fi", 10);
      await pro.access.click("text=Wi-Fi@0");
    }),
  );
}`}</code></pre>
            <p>
              Declaring any <code>pro.*</code> permission lists the extension for Gratux Pro only. The user still has to
              allow each permission for it, once, with <code>pro perm ext allow</code> or in the consent dialog.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
