import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Gratux handles data in the Android app and on the gratux.studic.in marketplace.",
};

const updated = "3 December 2026";

export default function PrivacyPage() {
  return (
    <main className="container page">
      <p><Link href="/">← Gratux Marketplace</Link></p>

      <article className="panel" style={{ maxWidth: 840 }}>
        <h1 style={{ marginTop: 0 }}>Gratux Privacy Policy</h1>
        <p style={{ color: "var(--muted)" }}>Last updated: {updated}</p>

        <p>
          Gratux is an offline-first Android development environment. This policy
          explains what the app and the <code>gratux.studic.in</code> marketplace do
          with your data. In short: Gratux has no account system, no analytics, no
          advertising and no server of its own that stores your source code,
          terminal output or workspace files. Everything you edit or run stays on
          your device unless you explicitly send it somewhere, for example to an AI
          provider you configure yourself or to the package mirrors that{" "}
          <code>sid</code> downloads from.
        </p>

        <h2>1. Data Gratux does not collect</h2>
        <ul>
          <li>No account, name, e-mail address or phone number is required to use the app.</li>
          <li>No analytics, crash-reporting SDK, advertising SDK or tracking identifier is included in the app.</li>
          <li>Gratux does not operate a backend that receives your source code, terminal output or workspace files.</li>
        </ul>

        <h2>2. Data stored on your device</h2>
        <p>
          Gratux stores the following in its private app storage and removes it when
          you uninstall the app:
        </p>
        <ul>
          <li>the Termux-compatible Linux userland and any packages you install with <code>sid</code>;</li>
          <li>files you create in the built-in workspace, terminal history/scrollback and the terminal session state while the app runs;</li>
          <li>app settings, including editor preferences and, if you add them, AI provider API keys;</li>
          <li>AI chat history, extension settings and extension permissions;</li>
          <li>exported logs you choose to save.</li>
        </ul>
        <p>
          The Android backup and device-transfer rules for Gratux exclude all of
          this data, so it is not uploaded to Google&apos;s backup service.
        </p>

        <h2>3. Files and storage access</h2>
        <p>
          Gratux requests the &quot;All files access&quot; permission
          (<code>MANAGE_EXTERNAL_STORAGE</code>) only so that the terminal, editor,
          git and language servers can work with a project folder you pick on shared
          storage, using real filesystem paths the shell can use. Gratux reads a file
          only when you open it or when a command you run reads it. Files are never
          uploaded by Gratux itself.
        </p>
        <p>If you deny the permission, the app-private workspace still works.</p>

        <h2>4. Network use</h2>
        <p>Gratux makes network requests only when they are part of an action you start:</p>
        <ul>
          <li><code>sid</code>/<code>pkg</code> downloads package indexes and <code>.deb</code> files from the mirrors listed in the Termux repositories configured in the app;</li>
          <li>the first-run setup downloads the Termux bootstrap archive and verifies its SHA-256 checksum;</li>
          <li>the Extensions page loads the catalogue from the Gratux marketplace and downloads the extensions you choose to install;</li>
          <li>the AI assistant sends your prompt, and any file or terminal context you attach to it, to the provider you selected;</li>
          <li>language servers may download their own components;</li>
          <li>extensions may access the network only if they declare and you grant the network permission.</li>
        </ul>
        <p>
          Those third parties (package mirrors, GitHub, the extension marketplace and
          AI providers) receive the request data necessary to answer it, including
          your IP address, under their own privacy policies. AI provider keys you
          enter are stored locally and sent only to that provider.
        </p>

        <h2>5. Extensions</h2>
        <p>
          Extensions are third-party programs. Each extension declares the
          permissions it needs (files, terminal, network, AI, UI) and Gratux asks you
          before granting them. An extension can only use the permissions you grant.
          Review an extension before installing it; the developer of the extension is
          responsible for how it uses the access you give it.
        </p>

        <h2>6. AI features</h2>
        <p>
          The AI assistant is optional and disabled until you add a provider and an
          API key. Prompts, file contents you attach and command output you approve
          are sent to the model provider you configured. Gratux does not proxy or
          store that traffic. Inline autocomplete works the same way.
        </p>

        <h2>7. Marketplace website</h2>
        <p>
          The <code>gratux.studic.in</code> marketplace publishes extension listings
          and, when available, signed APKs. It does not use analytics or advertising.
          Download counters are aggregate numbers. If you submit an extension, the
          name, contact details and notes you enter are stored so the submission can
          be reviewed; the submitter IP address is stored only as a salted SHA-256
          hash for rate limiting. Published extension packages and their metadata are
          public by design.
        </p>

        <h2>8. Children</h2>
        <p>
          Gratux is a developer tool intended for users aged 13 and older and is not
          directed at children.
        </p>

        <h2>9. Your choices and data deletion</h2>
        <p>
          You can delete individual files, chat history and extension data inside the
          app. Uninstalling Gratux deletes the app&apos;s private storage, including
          the Linux userland and settings. Data you saved outside app storage, for
          example a project folder on shared storage, remains yours and is not
          touched by uninstall.
        </p>
        <p>
          For marketplace submissions, contact <a href="mailto:support@gratux.studic.in">support@gratux.studic.in</a>{" "}
          to request deletion of a pending submission or its contact details.
        </p>

        <h2>10. Changes</h2>
        <p>
          Material changes to this policy will be published with a new app release
          and noted in the release notes.
        </p>

        <h2>11. Contact</h2>
        <p>
          Questions about this policy:{" "}
          <a href="mailto:support@gratux.studic.in">support@gratux.studic.in</a>
        </p>
      </article>

      <footer style={{ marginTop: 32 }}>
        <Link href="/">Extensions</Link> · <Link href="/apps">Apps</Link> ·{" "}
        <Link href="/docs">SDK docs</Link>
      </footer>
    </main>
  );
}
