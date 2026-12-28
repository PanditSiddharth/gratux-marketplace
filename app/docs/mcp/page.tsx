import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "MCP server, themes and backup",
  description: "Connect other AI apps to Gratux over MCP, switch themes, and back up or restore your setup.",
  alternates: { canonical: "/docs/mcp" },
};

export default function DocPage() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <h1>MCP, themes and backup</h1>
        <p>These need Gratux 1.4.0 or newer.</p>
      </section>

      <h2>Connect other AI apps (MCP)</h2>
      <ol>
        <li>Open AI settings, then Connect other AIs (MCP).</li>
        <li>Turn on MCP access and agree.</li>
        <li>Add the shown address and key to your AI app.</li>
        <li>Keep Gratux open and the phone online.</li>
      </ol>
      <p>
        Connected apps can read and edit files, run commands, search the web and see the IDE state. Changes and
        commands ask you first, unless you turn on Auto-approve MCP actions. Make a new key to cut off access.
        Requests pass through a relay on gratux.studic.in; see the <Link href="/privacy">privacy policy</Link>.
      </p>
      <p>
        Extensions can add tools of their own. See <Link href="/docs/reference/api">API and commands</Link>.
      </p>

      <h2>Themes</h2>
      <p>
        Install Gratux Themes from Extensions, then run Themes: Choose theme from the command palette. You can
        also create or delete a custom theme, or go back to the default.
      </p>

      <h2>Backup and restore</h2>
      <p>
        Menu, then Create backup. Choose what to include and set a password. The backup is saved in the
        gratux-backup folder on the phone. To restore, use Menu, then Restore backup, or choose your backup while
        setting up a new install. Gratux restarts afterwards. A forgotten password cannot be recovered.
      </p>
    </main>
  );
}
