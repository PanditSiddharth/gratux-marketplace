import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Kotlin engine",
  description:
    "Write Kotlin on your phone and run it inside Gratux Pro: setup, body and class scripts, modules, approvals and troubleshooting.",
};

const contextMembers: [string, string][] = [
  ["context", "Application context of Gratux Pro. Any Android API the app may use is reachable from here."],
  ["scriptName, args", "File name of the script and the command line arguments after it."],
  ["dataDir", "Private folder of this script. It survives between runs."],
  ["home", "Home folder of the Gratux Linux environment."],
  ["log(message)", "Adds a line to the output of pro engine run."],
  ["toast(message)", "Shows an Android toast."],
  ["runOnUiThread(block)", "Runs something on the main thread."],
  ["startActivity(intent)", "Starts an activity. NEW_TASK is added for you."],
  ["sh(command) and sh(command, seconds)", "Runs bash in the Gratux Linux environment and returns exitCode, stdout and stderr."],
  ["cli(args...)", "Runs a pro command, for example cli(\"device\"). Throws when it fails."],
  ["requestAndroidPermissions(names...)", "Shows the Android permission dialogs. Returns true when all are granted."],
];

const problems: [string, string][] = [
  ["engine status says not ready", "Run gratux-engine-setup in a terminal. It installs what is missing; gratux-engine-setup --check shows the list."],
  ["android.jar is missing", "Builds made with an Android SDK bundle it. Otherwise gratux-engine-setup downloads one, or put your own at engine/android.jar."],
  ["denied: the script was not approved", "You chose Deny. Run the script again and choose Run once or Always allow this exact script."],
  ["not trusted yet", "Autostart and extensions never show a dialog. Run the script once with pro engine run and choose Always allow."],
  ["Changing one letter asks again", "That is on purpose. Approval belongs to the SHA-256 of the exact source."],
  ["Relative file name not found", "File names are resolved from the folder you typed the command in, so pro engine run torch.kt works. Use the full path if you run it from another app."],
  ["The first compile is slow", "kotlinc starts a JVM on the phone. Results are cached by source hash, so the second run is fast."],
];

export default function EngineDocs() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">GRATUX PRO</p>
        <h1>Kotlin engine</h1>
        <p>
          The engine compiles a Kotlin file on the phone and runs it inside the Gratux Pro process. It can call any
          Android API that the app itself can call, and it gets no power Android has not given to the app: permission
          dialogs still appear. It is part of <Link href="/docs/pro">Gratux Pro</Link> only.
        </p>
        <div className="row">
          <Link className="btn" href="/docs/cli/pro#engine">Engine commands</Link>
        </div>
      </section>

      <nav className="docs-toc" aria-label="Kotlin engine sections">
        <a href="#setup">First run</a>
        <a href="#scripts">Write a script</a>
        <a href="#context">What a script gets</a>
        <a href="#modules">Modules</a>
        <a href="#safety">Safety</a>
        <a href="#help">Troubleshooting</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#setup">First run</a>
          <a href="#scripts">Write a script</a>
          <a href="#context">What a script gets</a>
          <a href="#modules">Modules</a>
          <a href="#safety">Safety</a>
          <a href="#help">Troubleshooting</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="setup">
            <h2>First run</h2>
            <p>
              In a Gratux terminal, once. Every engine command, with all its options, is listed on the{" "}
              <Link href="/docs/cli/pro#engine">Commands page</Link>; this page is the guide that goes with them.
            </p>
            <pre className="docs-code"><code>{`gratux-engine-setup      # JDK, Kotlin compiler, dexer
pro engine status        # should say: state : ready
pro engine example       # copies examples to ~/engine-examples
pro engine run ~/engine-examples/hello.kt`}</code></pre>
          </section>

          <section className="docs-section" id="scripts">
            <h2>Write a script</h2>
            <p>
              <strong>Body mode.</strong> Write statements. The engine wraps them in a class and the context is the
              implicit receiver. The last expression is printed.
            </p>
            <pre className="docs-code"><code>{`import android.os.Build

log("device: " + Build.MODEL)
toast("Hello from Kotlin")
sh("uname -m").stdout.trim()`}</code></pre>
            <p>
              <strong>Class mode.</strong> Write a class that implements <code>ProScript</code> on the same line as{" "}
              <code>class</code>. Add <code>// @entry: ClassName</code> if you have several.
            </p>
            <pre className="docs-code"><code>{`import com.gtxpro.engine.ProEngineContext
import com.gtxpro.engine.ProScript

class Hello : ProScript {
    override fun run(ctx: ProEngineContext): Any? {
        ctx.toast("Hello " + ctx.context.packageName)
        return "ok"
    }
}`}</code></pre>
            <p>
              Compiler errors show the line numbers of your file. A script stops after 120 seconds by default (900 at
              most) and its source may be up to 256 KB.
            </p>
          </section>

          <section className="docs-section" id="context">
            <h2>What a script gets</h2>
            <div className="docs-api-list">
              {contextMembers.map(([name, text]) => (
                <div className="docs-api-item" key={name}>
                  <code>{name}</code>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="docs-section" id="modules">
            <h2>Modules</h2>
            <p>
              A module is a folder with <code>module.json</code> and one Kotlin entry file. A module can start on every
              app launch, which makes it a way to add native features to Gratux Pro itself.
            </p>
            <pre className="docs-code"><code>{`{
  "name": "hello-module",
  "version": "1.0.0",
  "description": "Shows a toast every time Gratux Pro starts",
  "entry": "main.kt"
}`}</code></pre>
            <pre className="docs-code"><code>{`pro engine modules install ~/engine-examples/hello-module
pro engine run <path of main.kt>      # choose: Always allow this exact script
pro engine modules enable hello-module`}</code></pre>
            <p>
              Names use lowercase letters, digits and dashes (up to 41 characters). Autostart only runs files you
              already approved with Always allow, and it never shows a dialog.
            </p>
          </section>

          <section className="docs-section" id="safety">
            <h2>Safety</h2>
            <p>
              An engine script has every privilege of the app, so nothing runs silently. The first time an exact script
              is about to run, a dialog shows its full source and you choose Run once, Always allow this exact script,
              or Deny. Changing a single character changes the SHA-256 and asks again. Read the source before you
              approve it, and only install modules you trust.
            </p>
            <div className="notice">
              Extensions cannot start engine scripts: the engine is started by you from the terminal, or by a module you
              enabled. The permissions <code>pro.engine.run</code> and <code>pro.engine.manage</code> are declared in the
              app, but no extension API uses them in this version. Extensions get the{" "}
              <Link href="/docs/pro/api">gratux.pro API</Link> instead.
            </div>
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
    </main>
  );
}
