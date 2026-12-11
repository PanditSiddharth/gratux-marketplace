import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Gratux Pro and Kotlin Engine",
  description:
    "Gratux Pro permissions, the gratux.pro extension API, the native Kotlin engine, engine modules, updates and how to publish the Pro APK.",
};

const permissions: [string, string][] = [
  ["pro.android.permissions", "List and request the Android permissions of the Pro app."],
  ["pro.sms.read", "Read text messages."],
  ["pro.sms.send", "Send text messages."],
  ["pro.calls.read", "Read the call log."],
  ["pro.calls.place", "Start phone calls."],
  ["pro.contacts.read", "Read contacts."],
  ["pro.notifications.read", "Read notifications (also needs Notification access in Android settings)."],
  ["pro.apps.install", "Install APK files (the system installer asks the user to confirm)."],
  ["pro.apps.manage", "List, inspect, launch and uninstall apps."],
  ["pro.device.info", "Read device model, Android version and CPU."],
];

const proApi: [string, string][] = [
  ["pro.sms", "list(options) and send(number, text)."],
  ["pro.calls", "list(options) and dial(number)."],
  ["pro.contacts", "list(options)."],
  ["pro.notifications", "list(options)."],
  ["pro.apps", "list, info, launch, uninstall and install."],
  ["pro.device", "info()."],
  ["pro.permissions", "list() and request(names)."],
];

const contextMembers: [string, string][] = [
  ["context", "Application context of Gratux Pro. Any Android API the app may use is reachable from here."],
  ["scriptName, args", "File name of the script and the command line arguments after it."],
  ["dataDir", "Private folder of this script. It survives between runs."],
  ["home", "Home folder of the Gratux Linux environment."],
  ["log(message)", "Adds a line to the output of gratux engine run."],
  ["toast(message)", "Shows an Android toast."],
  ["runOnUiThread(block)", "Runs something on the main thread."],
  ["startActivity(intent)", "Starts an activity. NEW_TASK is added for you."],
  ["sh(command) and sh(command, seconds)", "Runs bash in the Gratux Linux environment and returns exitCode, stdout and stderr."],
  ["cli(args...)", "Runs a Pro command, for example cli(\"device\"). Throws when it fails."],
  ["requestAndroidPermissions(names...)", "Shows the Android permission dialogs. Returns true when all are granted."],
];

const cliCommands: [string, string][] = [
  ["gratux engine status", "Toolchain, compiled scripts, trusted scripts and modules."],
  ["gratux engine run <file.kt> [args]", "Compile (cached) and run a Kotlin script."],
  ["gratux engine eval '<code>'", "Run a snippet."],
  ["gratux engine compile <file.kt>", "Compile only. Nothing runs."],
  ["gratux engine example", "Copy example scripts to ~/engine-examples."],
  ["gratux engine trust list | revoke <sha|all>", "See or take back your Always allow choices."],
  ["gratux engine modules list | install | run | enable | disable | remove", "Manage engine modules."],
  ["gratux engine clean", "Delete compiled scripts and the API jar."],
  ["gratux-engine-setup", "One time: install the JDK, Kotlin compiler and a dexer."],
];

const publishCommands: [string, string][] = [
  ["bash probuilder/publish-pro.sh \"What changed\"", "Build the signed APK and publish it. Users see an update popup and can press Later."],
  ["bash probuilder/publish-pro.sh \"What changed\" --draft", "Upload, but keep the listing hidden."],
  ["bash probuilder/publish-pro.sh --dry-run", "Build and run all checks. Nothing is uploaded."],
];

const problems: [string, string][] = [
  ["engine status says not ready", "Run gratux-engine-setup in a terminal. It installs what is missing; gratux-engine-setup --check shows the list."],
  ["android.jar is missing", "Builds made with an Android SDK bundle it. Otherwise gratux-engine-setup downloads one, or put your own at engine/android.jar."],
  ["denied: the script was not approved", "You chose Deny. Run the script again and choose Run once or Always allow this exact script."],
  ["not trusted yet", "Autostart and extensions never show a dialog. Run the script once with gratux engine run and choose Always allow."],
  ["Changing one letter asks again", "That is on purpose. Approval belongs to the SHA-256 of the exact source."],
  ["Relative file name not found", "File names are resolved from the folder you typed the command in, so gratux engine run torch.kt works. Use the full path if you run it from another app."],
  ["The first compile is slow", "kotlinc starts a JVM on the phone. Results are cached by source hash, so the second run is fast."],
  ["Update required screen", "An admin marked the newest release as required. Press Download and install; if asked, allow installs from Gratux Pro once."],
  ["Update fails: checksum mismatch", "The download was cut or changed. It is discarded on purpose. Check Again on a stable connection."],
];

export default function ProDocs() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">GRATUX PRO</p>
        <h1>Gratux Pro and the Kotlin engine</h1>
        <p>
          Gratux Pro is the unrestricted build of Gratux. It is not on the Play Store: it is made
          from the Gratux source by a patch tool and installed as an APK. It adds extra permissions
          for extensions and an engine that runs native Kotlin code inside the app.
        </p>
        <div className="row">
          <Link className="btn" href="/pro">Get Gratux Pro</Link>
          <Link className="btn ghost" href="/docs/cli">All commands explained</Link>
          <Link className="btn ghost" href="/docs">SDK documentation</Link>
        </div>
      </section>

      <nav className="docs-toc" aria-label="Gratux Pro sections">
        <a href="#what">What is Pro</a>
        <a href="#permissions">Pro permissions</a>
        <a href="#api">gratux.pro API</a>
        <a href="#engine">Kotlin engine</a>
        <a href="#cli">Commands</a>
        <a href="#modules">Modules</a>
        <a href="#safety">Safety</a>
        <a href="#updates">Updates</a>
        <a href="#build">Build and publish</a>
        <a href="#help">Troubleshooting</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#what">What is Pro</a>
          <a href="#permissions">Pro permissions</a>
          <a href="#api">gratux.pro API</a>
          <a href="#engine">Kotlin engine</a>
          <a href="#cli">Commands</a>
          <a href="#modules">Modules</a>
          <a href="#safety">Safety</a>
          <a href="#updates">Updates</a>
          <a href="#build">Build and publish</a>
          <a href="#help">Troubleshooting</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="what">
            <h2>What is Gratux Pro</h2>
            <p>
              Gratux Pro has the application id <code>com.gtxpro</code> and installs next to the normal
              Gratux app. Everything in the normal SDK works. On top of that:
            </p>
            <ul>
              <li>Extra <code>pro.*</code> permissions and the <code>gratux.pro</code> extension API.</li>
              <li>The Kotlin engine: write Kotlin, run it inside the app, use any Android API.</li>
              <li>The <code>gratux perm</code>, <code>app</code>, <code>sms</code>, <code>calls</code>, <code>contacts</code>, <code>notifications</code>, <code>device</code> and <code>engine</code> commands.</li>
              <li>Automatic updates from this website, with an optional force update.</li>
            </ul>
            <div className="notice">
              Extensions that declare a <code>pro.*</code> permission are listed for Gratux Pro only. The
              Play edition does not know these permissions and refuses to install such an extension.
            </div>
          </section>

          <section className="docs-section" id="permissions">
            <h2>Pro permissions</h2>
            <p>
              Declare them in <code>gratux.json</code>. Each one is dangerous: it is never granted
              automatically and the user decides. The matching Android permission must be granted to the
              app as well (<code>gratux perm allow &lt;name&gt;</code>).
            </p>
            <div className="docs-api-list">
              {permissions.map(([name, text]) => (
                <div className="docs-api-item" key={name}>
                  <code>{name}</code>
                  <p>{text}</p>
                </div>
              ))}
            </div>
            <pre className="docs-code"><code>{`{
  "permissions": ["pro.sms.read"],
  "engines": { "gratux": "^1.0.0", "gratux-pro": "^1.0.0" }
}`}</code></pre>
          </section>

          <section className="docs-section" id="api">
            <h2>The gratux.pro API</h2>
            <p>
              Import <code>pro</code> from <code>@gratux/sdk</code>. In the Play edition it is
              undefined, so check before use if your extension also runs there.
            </p>
            <div className="docs-api-list">
              {proApi.map(([name, text]) => (
                <div className="docs-api-item" key={name}>
                  <code>{name}</code>
                  <p>{text}</p>
                </div>
              ))}
            </div>
            <pre className="docs-code"><code>{`import { pro, window } from "@gratux/sdk";

const device = await pro.device.info();
window.showInformationMessage(device.manufacturer + " " + device.model);`}</code></pre>
          </section>

          <section className="docs-section" id="engine">
            <h2>The Kotlin engine</h2>
            <p>
              The engine compiles a Kotlin file on the phone and runs it inside the Gratux Pro process.
              It can call any Android API that the app itself can call. It gets no power Android has not
              given to the app: permission dialogs still appear.
            </p>
            <p>First time, in a Gratux terminal:</p>
            <pre className="docs-code"><code>{`gratux-engine-setup      # JDK, Kotlin compiler, dexer
gratux engine status     # should say: state : ready
gratux engine example    # copies examples to ~/engine-examples
gratux engine run ~/engine-examples/hello.kt`}</code></pre>
            <p>
              <strong>Body mode.</strong> Write statements. The engine wraps them in a class and the
              context is the implicit receiver. The last expression is printed.
            </p>
            <pre className="docs-code"><code>{`import android.os.Build

log("device: " + Build.MODEL)
toast("Hello from Kotlin")
sh("uname -m").stdout.trim()`}</code></pre>
            <p>
              <strong>Class mode.</strong> Write a class that implements <code>ProScript</code> on the
              same line as <code>class</code>. Add <code>// @entry: ClassName</code> if you have several.
            </p>
            <pre className="docs-code"><code>{`import com.gtxpro.engine.ProEngineContext
import com.gtxpro.engine.ProScript

class Hello : ProScript {
    override fun run(ctx: ProEngineContext): Any? {
        ctx.toast("Hello " + ctx.context.packageName)
        return "ok"
    }
}`}</code></pre>
            <h3>What a script gets</h3>
            <div className="docs-api-list">
              {contextMembers.map(([name, text]) => (
                <div className="docs-api-item" key={name}>
                  <code>{name}</code>
                  <p>{text}</p>
                </div>
              ))}
            </div>
            <p>
              Compiler errors show the line numbers of your file. A script stops after 120 seconds by
              default and its source may be up to 256 KB.
            </p>
          </section>

          <section className="docs-section" id="cli">
            <h2>Commands</h2>
            <p>
              Engine commands are listed here. Every other Pro command (files, preview, permissions,
              apps, SMS, calls, contacts, notifications, device) is explained on the{" "}
              <Link href="/docs/cli">commands page</Link>. In the terminal, <code>gratux pro --help</code>{" "}
              prints a short list and the link.
            </p>
            <div className="docs-api-list">
              {cliCommands.map(([name, text]) => (
                <div className="docs-api-item" key={name}>
                  <code>{name}</code>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="docs-section" id="modules">
            <h2>Engine modules</h2>
            <p>
              A module is a folder with <code>module.json</code> and one Kotlin entry file. A module can
              start on every app launch, which makes it a way to add native features to Gratux Pro itself.
            </p>
            <pre className="docs-code"><code>{`{
  "name": "hello-module",
  "version": "1.0.0",
  "description": "Shows a toast every time Gratux Pro starts",
  "entry": "main.kt"
}`}</code></pre>
            <pre className="docs-code"><code>{`gratux engine modules install ~/engine-examples/hello-module
gratux engine run <path of main.kt>      # choose: Always allow this exact script
gratux engine modules enable hello-module`}</code></pre>
            <p>
              Names use lowercase letters, digits and dashes. Autostart only runs files you already
              approved with Always allow, and it never shows a dialog.
            </p>
          </section>

          <section className="docs-section" id="safety">
            <h2>Safety</h2>
            <p>
              An engine script has every privilege of the app, so nothing runs silently. The first time an
              exact script is about to run, a dialog shows its full source and you choose Run once, Always
              allow this exact script, or Deny. Changing a single character changes the SHA-256 and asks
              again. Extensions cannot start engine scripts. Read the source before you approve it, and only
              install modules you trust.
            </p>
          </section>

          <section className="docs-section" id="updates">
            <h2>Updates and force update</h2>
            <p>
              Every time Gratux Pro starts and the phone is online, the app asks this website which
              version is newest. It asks again when you come back to the app after 10 minutes.
            </p>
            <ul>
              <li><strong>Normal update:</strong> a popup shows what changed. Update now downloads and installs it, Later closes the popup.</li>
              <li><strong>Required update:</strong> a full screen replaces the app. It cannot be closed until the update is installed.</li>
              <li><strong>Offline:</strong> the last answer is remembered, so a required update still blocks an old build without internet.</li>
              <li><strong>Safety:</strong> the APK comes over https and its SHA-256 must match the website. A wrong checksum is thrown away. Android then asks you to confirm the install.</li>
            </ul>
            <p>
              Publishing never forces an update by itself. The admin decides in{" "}
              <code>Admin, Apps, Gratux Pro</code>: choose the version and mark it Required (the Force
              update box does this for the newest one). Every build older than that version is then blocked
              until it is updated. Turn it off the same way.
            </p>
          </section>

          <section className="docs-section" id="build">
            <h2>Build and publish the Pro APK</h2>
            <p>
              The Pro app is generated from the Gratux source by <code>probuilder</code>. Gratux itself is
              never modified. One command builds, signs and publishes. It reads the production keys from{" "}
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
              Each publish raises <code>probuilder/pro-build</code> by one, so you do not have to change
              the Gratux version. The new version shows on the{" "}
              <Link href="/apps/gratux-pro">Gratux Pro page</Link> and on the front page right away.
              Build only, without publishing:
            </p>
            <pre className="docs-code"><code>{`export ANDROID_HOME=~/Android/Sdk          # bundles android.jar for the engine
./probuilder/probuilder.sh verify          # patch + checks
./probuilder/release-pro.sh                # signed release APK + SHA-256
# result: dist/gratux-pro-release.apk and dist/release-info-pro.txt`}</code></pre>
            <p>
              Keep <code>probuilder/keys</code> safe: Pro updates only install over an APK signed with
              the same key, and the website refuses a release signed with a different key.
            </p>
          </section>

          <section className="docs-section" id="help">
            <h2>Troubleshooting</h2>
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

      <footer>
        Gratux Marketplace · <Link href="/">Home</Link> · <Link href="/docs">SDK docs</Link> ·{" "}
        <Link href="/docs/cli">Commands</Link> · <Link href="/docs/ide">IDE guide</Link>
      </footer>
    </main>
  );
}
