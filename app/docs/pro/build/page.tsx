import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Build and update Gratux Pro",
  description: "Updates, the Pro APK build and troubleshooting.",
};

const publishCommands: [string, string][] = [
  ["bash probuilder/publish-pro.sh \"What changed\"", "Build the signed APK and publish it. Users see an update popup and can press Later."],
  ["bash probuilder/publish-pro.sh \"What changed\" --draft", "Upload, but keep the listing hidden."],
  ["bash probuilder/publish-pro.sh --dry-run", "Build and run all checks. Nothing is uploaded."],
];

/** Problems about permissions, screen control, Shizuku and updates. Engine problems are on /docs/engine. */

const problems: [string, string][] = [
  ["An extension says permission denied", "Declaring a pro.* permission is not enough. Allow it for that extension: pro perm ext allow <ext-id> <pro.permission>. Then check that the Android permission is granted: pro perm list."],
  ["pro access says the service is off", "Run pro perm allow accessibility. On a sideloaded Android 13+ app, open App info, the three-dot menu, Allow restricted settings, then enable the service again."],
  ["pro priv says Shizuku is not set up", "Install and start Shizuku, export rish_shizuku.dex from it, then pro priv setup <file>. pro priv setup alone prints the steps."],
  ["Update required screen", "An admin marked the newest release as required. Press Download and install; if asked, allow installs from Gratux Pro once."],
  ["Update fails: checksum mismatch", "The download was cut or changed. It is discarded on purpose. Check Again on a stable connection."],
];

export default function DocPage() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">GRATUX PRO</p>
        <h1>Build and update Pro</h1>
        <p>
          Updates, building the Pro APK and fixing problems.
        </p>
      </section>

      <nav className="docs-toc" aria-label="On this page">
        <a href="#updates">Updates</a>
        <a href="#build">Build and publish</a>
        <a href="#help">Troubleshooting</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#updates">Updates</a>
          <a href="#build">Build and publish</a>
          <a href="#help">Troubleshooting</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="updates">
            <h2>Updates and force update</h2>
            <p>
              Every time Gratux Pro starts and the phone is online, the app asks this website which version is newest. It
              asks again when you come back to the app after 10 minutes.
            </p>
            <ul>
              <li><strong>Normal update:</strong> a popup shows what changed. Update now downloads and installs it, Later closes the popup.</li>
              <li><strong>Required update:</strong> a full screen replaces the app. It cannot be closed until the update is installed.</li>
              <li><strong>Offline:</strong> the last answer is remembered, so a required update still blocks an old build without internet.</li>
              <li><strong>Safety:</strong> the APK comes over https and its SHA-256 must match the website. A wrong checksum is thrown away. Android then asks you to confirm the install.</li>
            </ul>
            <p>
              Publishing never forces an update by itself. The admin decides in <code>Admin, Apps, Gratux Pro</code>:
              choose the version and mark it Required (the Force update box does this for the newest one). Every build
              older than that version is then blocked until it is updated. Turn it off the same way.
            </p>
          </section>

          <section className="docs-section" id="build">
            <h2>Build and publish the Pro APK</h2>
            <p>
              The Pro app is generated from the Gratux source by <code>probuilder</code>. Gratux itself is never
              modified. One command builds, signs and publishes. It reads the production keys from{" "}
              <code>gratux-marketplace/.env</code> itself.
            </p>
            <div className="docs-api-list">
              {publishCommands.map(([name, text]) => (
                <div className="docs-api-item" key={name}>
                  <code>{name}</code>
                  <p>{text}</p>
                </div>
              ))}
            </div>
            <p>
              Each publish raises <code>probuilder/pro-build</code> by one, so you do not have to change the Gratux
              version. The new version shows on the <Link href="/apps/gratux-pro">Gratux Pro page</Link> and on the front
              page right away. Build only, without publishing:
            </p>
            <pre className="docs-code"><code>{`export ANDROID_HOME=~/Android/Sdk          # bundles android.jar for the engine
./probuilder/probuilder.sh verify          # patch + checks
./probuilder/release-pro.sh                # signed release APK + SHA-256
# result: dist/gratux-pro-release.apk and dist/release-info-pro.txt`}</code></pre>
            <p>
              Keep <code>probuilder/keys</code> safe: Pro updates only install over an APK signed with the same key, and
              the website refuses a release signed with a different key.
            </p>
          </section>

          <section className="docs-section" id="help">
            <h2>Troubleshooting</h2>
            <p>Problems with the Kotlin engine are on the <Link href="/docs/engine#help">engine page</Link>.</p>
            <div className="docs-api-list">
              {problems.map(([title, text]) => (
                <div className="docs-api-item" key={title}>
                  <code>{title}</code>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </section>
        </article>
      </div>
    </main>
  );
}
