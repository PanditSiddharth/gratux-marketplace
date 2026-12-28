import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "API modules and built-in commands",
  description: "Gratux SDK API modules and built-in commands.",
};

const apiModules: [string, string][] = [
  ["commands", "Register and unregister commands, run contributed and built-in commands, list them, onDidExecuteCommand."],
  ["window", "Status bar items, messages, quick picks, input boxes, custom dialogs, progress, output and log channels, WebView views with package assets, showView, setExtensionDetails and clearExtensionDetails."],
  ["workspace", "Root and folders, findFiles, relativePath, openFile, saveAll, watchers for creation, change and deletion, configuration."],
  ["fs", "Text and binary reads, write, exists, stat, list, create, delete, rename, copy. Sandboxed to the workspace."],
  ["editor", "Active document snapshot, selection, insert, replace, applyEdits, setSelection, reveal, save, find, replaceAll, line decorations, document, selection and save events."],
  ["languages", "Register languages and completion, hover, definition, reference, formatting, code action and symbol providers; diagnostics."],
  ["lsp", "Register, start and stop language servers installed in the prefix; status."],
  ["terminal", "Real PTY sessions: create, show, sendText, execute, read, resize, close, list, profiles, events."],
  ["network", "fetch over native HTTP, cancelAll, createWebSocket."],
  ["storage", "Per-extension key/value store; secrets are encrypted with an Android Keystore key."],
  ["config", "Global and workspace settings, update, change events."],
  ["android", "Notifications, clipboard, share, open URL, device info, document picker, text and binary document reads, lifecycle events."],
  ["ai", "Providers, models, one-shot requests, real streaming with cancellation."],
  ["env", "App and SDK version, architecture, prefix, home, workspace."],
  ["mcp", "registerTool: offer a tool to AI apps connected over MCP. Permission mcp.tools, SDK 2.2 (Gratux 1.4.0+). Activate on onStartupFinished. AI apps see ext_<name>, every call is approved unless auto-approve is on, and a call has 60 seconds."],
  ["permissions", "check, getGranted, getDeclared, request, onDidChange."],
  ["pro", "Gratux Pro only. See the Pro API page."],
];

const builtinCommands: [string, string, string][] = [
  ["gratux.save, gratux.run", "none", "Save or run the active file."],
  ["gratux.openFile", "absolute path", "Open a file in the editor."],
  ["gratux.toggleExplorer", "none", "Show or hide the file explorer."],
  ["gratux.setFontSize", "number 8 to 32", "Set the editor font size."],
  ["gratux.setTheme", "{ name, colors } or none", "Set the editor colours; none restores the default."],
  ["gratux.newTerminal, gratux.toggleTerminal", "none", "Terminal panel."],
  ["gratux.togglePreview, gratux.openPreview, gratux.setPreviewUrl, gratux.closePreview", "optional address", "Preview panel."],
  ["gratux.showExtensions, gratux.showPackages, gratux.showGit, gratux.showLanguageServers, gratux.showMenu", "none", "Open that screen."],
  ["gratux.toggleQuickBar, gratux.commandPalette", "none", "Quick bar and command palette."],
  ["gratux.ai.chat, gratux.ai.agent", "none", "AI panel."],
  ["gratux.sshConnect, gratux.sshMenu, gratux.sshDisconnect", "none", "SSH dialogs and disconnect."],
];

const surfaces: string[] = [
  "Status bar items are not drawn in a bottom bar. They appear in the extension's floating widget and on its card in the Installed list.",
  "The floating bubble can show one value from your status text. Separate values with a middle dot (·) and the user can pick which one to show.",
  "Icon codes in status text: $(note), $(file), $(search), $(check), $(warning), $(error), $(info), $(gear), $(play) and $(sync). Other codes are dropped.",
  "window.setExtensionDetails shows your own rows (at most 20) and buttons (at most 8) on the extension's card and widget. A row with a command is tappable. Each call replaces the earlier details.",
];

export default function DocPage() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">SDK REFERENCE</p>
        <h1>API modules and commands</h1>
        <p>
          API modules, built-in commands, widgets and status.
        </p>
      </section>

      <nav className="docs-toc" aria-label="On this page">
        <a href="#api">API modules</a>
        <a href="#builtin">Built-in commands</a>
        <a href="#surfaces">Widgets and status</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#api">API modules</a>
          <a href="#builtin">Built-in commands</a>
          <a href="#surfaces">Widgets and status</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="api">
            <h2>API modules</h2>
            <p>
              Import them from <code>@gratux/sdk</code>. Every call is checked against the extension&apos;s permissions.
            </p>
            <div className="docs-api-list">
              {apiModules.map(([name, text]) => (
                <div className="docs-api-item" key={name}>
                  <code>{name}</code>
                  <p>{text}</p>
                </div>
              ))}
            </div>
            <p>
              Full TypeScript interfaces:{" "}
              <a href="https://github.com/PanditSiddharth/gratux-sdk/tree/main/src">SDK source</a>. Working{" "}
              <a href="https://github.com/PanditSiddharth/gratux-sdk/tree/main/examples">examples</a> and{" "}
              <a href="https://github.com/PanditSiddharth/gratux-sdk/tree/main/pro-examples">Pro examples</a>.{" "}
              Starter templates:{" "}
              <a href="https://github.com/PanditSiddharth/gratux-sdk/tree/main/templates">basic and webview</a>.
            </p>
          </section>

          <section className="docs-section" id="builtin">
            <h2>Built-in commands</h2>
            <p>
              Run them with <code>commands.executeCommand</code>. The <code>BuiltinCommandId</code> type in the SDK lists
              all of them.
            </p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Command</th><th>Argument</th><th>Does</th></tr>
                </thead>
                <tbody>
                  {builtinCommands.map(([command, arg, does]) => (
                    <tr key={command}>
                      <td><code>{command}</code></td>
                      <td>{arg}</td>
                      <td>{does}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <pre className="docs-code"><code>{`import { commands, terminal } from "@gratux/sdk";

await commands.executeCommand("gratux.setFontSize", 18);
await commands.executeCommand("gratux.showGit");

// Git and SSH have no API module of their own. Run them in a terminal session
// (needs the terminal permissions). With an SSH folder open, new terminals
// log in to the server.
const t = terminal.createTerminal({ name: "git status" });
await t.execute("git status");`}</code></pre>
          </section>

          <section className="docs-section" id="surfaces">
            <h2>Floating widgets and status</h2>
            <ul>
              {surfaces.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p>
              How users turn widgets on and move them is in the <Link href="/docs/ide#floating">IDE guide</Link>.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
