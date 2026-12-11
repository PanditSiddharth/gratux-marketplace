import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Gratux commands",
  description: "Every gratux command in Gratux Pro, explained.",
};

type Group = { id: string; title: string; note?: string; commands: [string, string][] };

const groups: Group[] = [
  {
    id: "files",
    title: "Files and editor",
    commands: [
      ["code .", "Open the current folder as the workspace."],
      ["code <folder>", "Open a folder as the workspace. `gratux open` does the same."],
      ["code <file> [more files]", "Open files in the editor. Missing files are created."],
      ["code app.js:12:5", "Open a file at line 12, column 5."],
      ["echo hi | code -", "Open piped text as a temporary file."],
      ["gratux goto <line[:col]>", "Jump to a line in the current file."],
      ["gratux save", "Save the current file."],
      ["gratux undo", "Undo in the editor."],
      ["gratux redo", "Redo in the editor."],
      ["gratux run", "Run the current file. An HTML file opens in the preview."],
      ["gratux hover", "Show information about the symbol at the cursor."],
      ["gratux definition", "Go to the definition of the symbol at the cursor."],
      ["gratux file ls [dir]", "List a folder."],
      ["gratux file delete <path>", "Delete a file or folder."],
    ],
  },
  {
    id: "preview",
    title: "Preview browser",
    commands: [
      ["gratux preview", "Open the preview and detect a running dev server."],
      ["gratux preview 3000", "Open a local port."],
      ["gratux preview <url>", "Open any address, for example http://localhost:5173."],
      ["gratux preview index.html", "Open a file of the workspace."],
      ["gratux preview toggle", "Open the preview, or close it when it is open."],
      ["gratux preview close", "Close the preview."],
      ["gratux preview reload", "Reload the page."],
      ["gratux preview fullscreen", "Switch full screen on or off."],
      ["gratux preview devtools [on|off]", "Show or hide the developer tools."],
      ["gratux preview device mobile|tablet|desktop", "Choose the emulated screen size."],
      ["gratux preview rotate [portrait|landscape]", "Rotate the emulated device."],
    ],
  },
  {
    id: "panels",
    title: "IDE panels",
    commands: [
      ["gratux explorer [open|close]", "File explorer."],
      ["gratux terminal [open|close|toggle|new]", "Terminal panel, or a new terminal."],
      ["gratux terminal run <command>", "Run a command in the terminal panel."],
      ["gratux extensions", "Extension manager."],
      ["gratux packages", "Package manager."],
      ["gratux git", "Source control."],
      ["gratux palette", "Command palette."],
      ["gratux lsp", "Language servers."],
      ["gratux header [show|hide]", "Top toolbar."],
      ["gratux chat <message>", "Ask the AI chat a question."],
      ["gratux chat open|close|clear", "Open, close or empty the AI chat."],
      ["gratux status", "Print what the IDE currently shows."],
      ["gratux notify <text>", "Show a message in the IDE."],
      ["gratux doctor", "Check and repair the Linux environment."],
    ],
  },
  {
    id: "permissions",
    title: "Android permissions",
    note: "Android always asks you in a dialog or a settings page. Keep Gratux Pro open on screen while it does. In `gratux perm list`, ✓ means granted, ✗ not granted, - not on this Android version.",
    commands: [
      ["gratux perm list", "All permissions with their state."],
      ["gratux perm status <name>", "State of one permission."],
      ["gratux perm allow <name...|all>", "Allow it for Pro and ask Android to grant it."],
      ["gratux perm deny <name...|all>", "Block it for extensions and Pro commands."],
      ["gratux perm request <name...>", "Only ask Android. Your allow or deny choice stays."],
      ["gratux perm reset <name...|all>", "Remove your allow or deny choice."],
      ["gratux perm settings", "Open the Android settings page of Gratux Pro."],
      ["gratux perm ext list <ext-id>", "What you decided for one extension."],
      ["gratux perm ext allow <ext-id> <pro.perm>", "Let an extension use a pro.* permission. `deny` and `reset` work the same way."],
      ["gratux permission storage", "Ask for all-files access."],
    ],
  },
  {
    id: "apps",
    title: "Apps",
    commands: [
      ["gratux app list [--all]", "Installed apps. --all includes system apps."],
      ["gratux app install <file.apk>", "Install an APK, for example one you just built. Android asks you to confirm."],
      ["gratux app uninstall <package>", "Open the uninstall dialog."],
      ["gratux app launch <package>", "Start an app."],
      ["gratux app info <package>", "Version and last update of an app."],
    ],
  },
  {
    id: "device",
    title: "Messages, calls and device",
    note: "Each needs its permission first, for example `gratux perm allow sms.read`.",
    commands: [
      ["gratux sms list [n]", "Latest text messages (20 if you give no number)."],
      ["gratux sms send <number> <text>", "Send a text message. Your operator may charge for it."],
      ["gratux calls list [n]", "Latest entries of the call log."],
      ["gratux calls dial <number>", "Start a phone call."],
      ["gratux contacts [n]", "Contact names and numbers."],
      ["gratux notifications list [n]", "Current notifications (needs notifications.listen)."],
      ["gratux device", "Model, Android version, CPU and Pro version."],
    ],
  },
  {
    id: "engine",
    title: "Kotlin engine",
    note: "Run `gratux-engine-setup` once. Every new script shows its source and asks for your approval.",
    commands: [
      ["gratux engine status", "Toolchain, cache, trusted scripts and modules."],
      ["gratux engine run <file.kt> [args]", "Compile (cached) and run a Kotlin script."],
      ["gratux engine eval '<code>'", "Run a short piece of Kotlin."],
      ["gratux engine compile <file.kt>", "Compile only. Nothing runs."],
      ["gratux engine example", "Copy examples to ~/engine-examples."],
      ["gratux engine trust list", "Scripts you chose Always allow for."],
      ["gratux engine trust revoke <sha|all>", "Take that approval back."],
      ["gratux engine modules list", "Installed engine modules."],
      ["gratux engine modules install <folder>", "Install a folder with module.json and main.kt."],
      ["gratux engine modules run <name>", "Run a module now."],
      ["gratux engine modules enable <name>", "Start it on every app launch. `disable` stops that."],
      ["gratux engine modules remove <name>", "Delete a module."],
      ["gratux engine clean", "Delete compiled scripts and the API jar."],
    ],
  },
];

export default function CliDocs() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">GRATUX PRO</p>
        <h1>Commands</h1>
        <p>
          Every command you can type in the Gratux Pro terminal. The file, preview and panel commands
          also work in Gratux; the rest are Pro only. In the app, <code>gratux help</code> prints the short list.
        </p>
      </section>

      <nav className="docs-toc" aria-label="Command groups">
        {groups.map((g) => (
          <a key={g.id} href={`#${g.id}`}>{g.title}</a>
        ))}
      </nav>

      {groups.map((g) => (
        <section className="docs-section" id={g.id} key={g.id}>
          <h2>{g.title}</h2>
          {g.note && <p>{g.note}</p>}
          <div className="docs-api-list">
            {g.commands.map(([command, text]) => (
              <div className="docs-api-item" key={command}>
                <code>{command}</code>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>
      ))}

      <p style={{ marginTop: 24 }}>
        More: <Link href="/docs/pro">Gratux Pro and the Kotlin engine</Link>
      </p>
    </main>
  );
}
