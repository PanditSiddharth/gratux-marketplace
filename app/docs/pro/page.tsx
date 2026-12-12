import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Gratux Pro overview",
  description:
    "Gratux Pro: what it is, all pro.* extension permissions, how a call is checked, updates and how to publish the Pro APK.",
};

type PermGroup = { id: string; title: string; note?: string; items: [string, string][] };

/** Keep in sync with ProCore.kt (ProPermissions.specs): 32 permissions. */
const permGroups: PermGroup[] = [
  {
    id: "perm-messages",
    title: "Messages, calls and contacts",
    items: [
      ["pro.sms.read", "Read text messages."],
      ["pro.sms.send", "Send text messages."],
      ["pro.sms.events", "See text messages as they arrive. Kept in memory only, never written to disk."],
      ["pro.calls.read", "Read the call log."],
      ["pro.calls.place", "Start phone calls."],
      ["pro.contacts.read", "Read and search contacts."],
      ["pro.contacts.write", "Add and delete contacts."],
      ["pro.calendar", "Read, add and delete calendar events."],
      ["pro.media.read", "List photos, videos and audio and copy them into the captures folder."],
    ],
  },
  {
    id: "perm-apps",
    title: "Notifications, apps and device",
    items: [
      ["pro.notifications.read", "Read notifications of other apps (also needs Notification access in Android settings)."],
      ["pro.notifications.reply", "Reply to, tap and dismiss notifications of other apps."],
      ["pro.apps.install", "Install APK files (the system installer asks the user to confirm)."],
      ["pro.apps.manage", "List, inspect, launch and uninstall apps."],
      ["pro.device.info", "Read device model, Android version and CPU."],
      ["pro.android.permissions", "List and request the Android permissions of the Pro app."],
    ],
  },
  {
    id: "perm-control",
    title: "Screen control, system and intents",
    items: [
      ["pro.access", "Read the on-screen content of any app; tap, type, swipe, drag, scroll, wait for screens, take screenshots. Needs the Accessibility Service enabled by you."],
      ["pro.system", "Clipboard, vibration, torch, location, battery, Wi-Fi and Bluetooth info, sensors, volume, brightness, Do Not Disturb and app usage. Each also needs its own Android permission."],
      ["pro.intent", "Open any link, app screen or settings page and send intents to other apps. Phone calls are excluded."],
      ["pro.shell", "Privileged shell through Shizuku. Almost full control of the phone: allow only for extensions you fully trust."],
    ],
  },
  {
    id: "perm-capture",
    title: "Capture",
    note: "An ongoing notification is shown during a capture, and files go to the Gratux Pro captures folder.",
    items: [
      ["pro.capture.camera", "Take photos."],
      ["pro.capture.microphone", "Record audio, up to 10 minutes per recording."],
      ["pro.capture.screen", "Screenshots and screen recording. Android asks you for every single capture."],
      ["pro.capture.hold", "Start a visible foreground service so Gratux Pro keeps running."],
    ],
  },
  {
    id: "perm-security",
    title: "Security",
    items: [
      ["pro.security.admin", "Lock the screen through the device-admin lock policy. It cannot wipe data or change passwords."],
      ["pro.security.vpn", "Block network access of named apps with a local VPN. Android asks for consent and shows the key icon."],
      ["pro.security.biometric", "Show the fingerprint, face or screen-lock prompt and report the result."],
    ],
  },
  {
    id: "perm-hardware",
    title: "Hardware and files",
    items: [
      ["pro.hardware", "Bluetooth LE scan, connect and advertise, Wi-Fi scan, NFC status, USB devices, companion devices and CPU wake lock. Each also needs its own Android permission."],
      ["pro.storage.picker", "Open the Android picker and access only the files or folders you choose."],
      ["pro.files.write", "Copy files from the Gratux Pro home into picked documents or folders, and into Pictures, Movies or Music."],
      ["pro.files.share", "Send files from the Gratux Pro home through the share sheet, or open them in another app."],
    ],
  },
  {
    id: "perm-engine",
    title: "Kotlin engine",
    note: "Declared in the app for the engine, but this version has no extension API that uses them: the engine is started by you, never by an extension.",
    items: [
      ["pro.engine.run", "Compile and run Kotlin code inside Gratux Pro. Every script also needs your approval."],
      ["pro.engine.manage", "Install, enable, disable and remove engine modules and the toolchain."],
    ],
  },
];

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

export default function ProDocs() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">GRATUX PRO</p>
        <h1>Gratux Pro overview</h1>
        <p>
          Gratux Pro is the unrestricted build of Gratux. It is not on the Play Store: it is made from the Gratux source
          by a patch tool and installed as an APK. It adds extra permissions for extensions, the <code>pro</code>{" "}
          command, and an engine that runs native Kotlin code inside the app.
        </p>
        <div className="row">
          <Link className="btn" href="/pro">Get Gratux Pro</Link>
        </div>
      </section>

      <nav className="docs-toc" aria-label="Gratux Pro sections">
        <a href="#what">What is Pro</a>
        <a href="#permissions">Pro permissions</a>
        <a href="#checks">How a call is checked</a>
        <a href="#engine">Kotlin engine</a>
        <a href="#updates">Updates</a>
        <a href="#build">Build and publish</a>
        <a href="#help">Troubleshooting</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#what">What is Pro</a>
          <a href="#permissions">Pro permissions</a>
          <a href="#checks">How a call is checked</a>
          <a href="#engine">Kotlin engine</a>
          <a href="#updates">Updates</a>
          <a href="#build">Build and publish</a>
          <a href="#help">Troubleshooting</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="what">
            <h2>What is Gratux Pro</h2>
            <p>
              Gratux Pro has the application id <code>com.gtxpro</code> and installs next to the normal Gratux app.
              Everything in the normal SDK works. On top of that:
            </p>
            <ul>
              <li>Extra <code>pro.*</code> permissions and the <Link href="/docs/pro/api">gratux.pro extension API</Link>.</li>
              <li>The <Link href="/docs/cli">pro command</Link>: permissions, apps, messages, notifications, screen control, intents, a privileged shell, capture, security, files, system and the engine. The normal <code>gratux</code> command stays exactly as it is.</li>
              <li>The <Link href="/docs/engine">Kotlin engine</Link>: write Kotlin, run it inside the app, use any Android API.</li>
              <li>Automatic updates from this website, with an optional force update.</li>
            </ul>
            <p>
              Installing a sideloaded app? Follow the <Link href="/docs/play-protect">Play Protect guide</Link>.
            </p>
            <div className="notice">
              Extensions that declare a <code>pro.*</code> permission are listed for Gratux Pro only. The Play edition
              does not know these permissions and refuses to install such an extension.
            </div>
          </section>

          <section className="docs-section" id="permissions">
            <h2>Pro permissions</h2>
            <p>
              Declare them in <code>gratux.json</code>. All 32 are dangerous: none is ever granted automatically and the
              user decides. The matching Android permission must be granted to the app as well (
              <code>pro perm allow &lt;name&gt;</code>; the names are on the <Link href="/docs/cli#names">Commands page</Link>).
              What each one unlocks in code is in the <Link href="/docs/pro/api">Pro API</Link>.
            </p>
            <pre className="docs-code"><code>{`{
  "permissions": ["pro.sms.read", "pro.access"],
  "engines": { "gratux": "^1.0.0", "gratux-pro": "^1.0.0" }
}`}</code></pre>
            {permGroups.map((g) => (
              <div key={g.id} id={g.id}>
                <h3>{g.title}</h3>
                {g.note && <p>{g.note}</p>}
                <div className="docs-api-list">
                  {g.items.map(([name, text]) => (
                    <div className="docs-api-item" key={name}>
                      <code>{name}</code>
                      <p>{text}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <section className="docs-section" id="checks">
            <h2>How a call is checked</h2>
            <p>Every <code>pro.*</code> call from an extension goes through four checks, in this order:</p>
            <ol>
              <li>The extension declared the permission and you granted it to the extension (the consent dialog, or <code>pro perm ext allow &lt;ext-id&gt; &lt;pro.permission&gt;</code>).</li>
              <li>You have not denied it for this extension (<code>pro perm ext deny</code>).</li>
              <li>You have not denied the matching Android permission for the whole app (<code>pro perm deny</code>).</li>
              <li>Android itself has granted the runtime permission or special access.</li>
            </ol>
            <p>
              <code>pro.shell</code> and <code>pro.access</code> reach almost everything on the phone, so decide them one
              extension at a time and read what the extension does first.
            </p>
          </section>

          <section className="docs-section" id="engine">
            <h2>Kotlin engine</h2>
            <p>
              Gratux Pro can compile and run Kotlin on the phone, with every script approved by you first. It has its own
              page: <Link href="/docs/engine">Kotlin engine</Link> covers setup, writing scripts, modules, safety and
              troubleshooting, and the engine commands are in the <Link href="/docs/cli#engine">Commands page</Link>.
              Extensions cannot start engine scripts.
            </p>
          </section>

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
