import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Gratux IDE Guide",
  description: "A simple guide to the Gratux Android IDE: quick bar, menu, floating extension windows, Git, SSH, what works and what is still missing.",
};

const menuItems: [string, string][] = [
  ["Extensions", "Install, enable and remove extensions."],
  ["Git", "Open the Git panel for the current folder."],
  ["Packages", "Install tools and packages into the Gratux environment with the gtx package manager."],
  ["Language servers", "Set up code completion and diagnostics for a language."],
  ["AI", "Chat, coding agent and AI settings."],
  ["Command palette", "Search every IDE command in one box."],
  ["Editor", "Font size (smaller or bigger) and the default start folder."],
  ["SSH", "Connect, disconnect, install server tools, read the setup log."],
  ["Quick bar", "Size, horizontal or vertical, show or hide, reset position."],
];

const floating: [string, string][] = [
  ["Installed list", "A closed card shows the extension name and version. Open it for the Enabled switch, its actions, details and permissions, and Uninstall."],
  ["Floating widget", "Turn it on from an installed extension's card to get a draggable round bubble. Tap it for the extension's information and actions. Minimize turns it back into a bubble, close hides it."],
  ["Bubble shows", "Choose what the bubble displays: the extension's icon or one of its live values, such as a word count."],
  ["Extension windows", "Extension views open as floating windows that you can move and resize. Tap a window or bubble to bring it to the front."],
];

const works: string[] = [
  "Floating quick bar: drag anywhere, snaps to edges and corners, resize, horizontal or vertical, collapse to a round button. Position and size are remembered.",
  "Docked at the top or bottom edge, the editor starts below (or ends above) the bar, so no code is hidden.",
  "Menu & settings from the gear icon in the quick bar or the bar under the file explorer.",
  "Git panel: staged and unstaged files, tap to stage or unstage, Pull, Push, Commit, Clone, and a name/email dialog when Git asks for an identity.",
  "Git over SSH: for an SSH folder the Git commands run on the server. An Install git button appears if git is missing.",
  "Language server install on the server for gopls, clangd, rust-analyzer and lua-language-server.",
  "Editor font size and default start folder in the menu.",
  "Extensions: install from the marketplace or from a .gxpkg file, with permission prompts.",
];

const missing: string[] = [
  "Extension icons: the icon field of an extension is not drawn inside the app yet.",
  "A vertical quick bar docked to the left or right edge still floats over the code. Only a horizontal bar docked at the top or bottom reserves space.",
  "Editor font size is applied to the editor with CSS. If a build does not change the size, tell us which file you had open.",
  "Language providers registered by extensions (completion, hover, and so on) are stored, but not every one is wired into the editor UI yet.",
  "The editor shows one document at a time. Tabs switch files and save the old one first.",
  "Extensions are Gratux-native. VS Code extensions (VSIX) are not supported.",
  "The server install recipe needs root or passwordless sudo for system packages; otherwise it installs a private copy under ~/.gratux when it can.",
];

const problems: [string, string][] = [
  ["I cannot see the quick bar", "It may be collapsed or hidden. Open Menu & settings, then Quick bar, and turn it on or reset its position."],
  ["The bar covers my code", "Drag the bar to the top or bottom edge. It snaps there and the editor moves below it."],
  ["I closed a floating widget", "Open Extensions, Installed, open the extension's card and turn Floating widget on again."],
  ["Git panel does nothing on my server", "Connect with SSH first. If git is not installed, tap Install git in the panel."],
  ["Commit fails with an identity error", "Enter your name and email in the dialog that appears, then commit again."],
  ["Language server missing on the server", "Menu, SSH, Server tools. Check Setup log if the install fails."],
  ["Font size did not change", "Change it once more in Menu, Editor. Reopen the file if needed."],
];

export default function IdeGuide() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">GRATUX IDE</p>
        <h1>Gratux IDE guide</h1>
        <p>
          A short, plain guide to using Gratux on your phone or tablet: where things are,
          what already works, and what is still on the way.
        </p>
        <div className="row">
          <Link className="btn" href="/docs">SDK documentation</Link>
          <Link className="btn ghost" href="/">Browse extensions</Link>
        </div>
      </section>

      <nav className="docs-toc" aria-label="IDE guide sections">
        <a href="#start">Getting started</a>
        <a href="#quickbar">Quick bar</a>
        <a href="#menu">Menu & settings</a>
        <a href="#floating">Floating extensions</a>
        <a href="#git">Git</a>
        <a href="#ssh">SSH</a>
        <a href="#status">What works and what is missing</a>
        <a href="#help">Troubleshooting</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#start">Getting started</a>
          <a href="#quickbar">Quick bar</a>
          <a href="#menu">Menu & settings</a>
          <a href="#floating">Floating extensions</a>
          <a href="#git">Git</a>
          <a href="#ssh">SSH</a>
          <a href="#status">Works and missing</a>
          <a href="#help">Troubleshooting</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="start">
            <h2>Getting started</h2>
            <p>
              Open a folder with the folder button in the file explorer, or set a
              default start folder in Menu & settings. Tap a file to edit it. Use the
              quick bar to save, run, undo, redo and open the terminal or preview.
            </p>
            <p>
              Not sure where something is? Open <strong>Menu & settings</strong>. Almost
              everything in the IDE can be reached from there.
            </p>
          </section>

          <section className="docs-section" id="quickbar">
            <h2>Quick bar</h2>
            <p>The quick bar floats above the editor and takes no space unless you dock it.</p>
            <div className="docs-api-list">
              <div className="docs-api-item"><code>Move</code><p>Drag the dotted handle anywhere. Let go near an edge or corner and it snaps there.</p></div>
              <div className="docs-api-item"><code>Resize</code><p>Drag the resize handle, or tap it to step through S, M, L and XL.</p></div>
              <div className="docs-api-item"><code>Rotate</code><p>Switch between a horizontal and a vertical bar.</p></div>
              <div className="docs-api-item"><code>Collapse</code><p>The close button turns the bar into a small round button. Tap it to open the bar again.</p></div>
              <div className="docs-api-item"><code>Dock at the top</code><p>Snap a horizontal bar to the top (or bottom) edge. The editor then starts below it, so no code is hidden.</p></div>
            </div>
          </section>

          <section className="docs-section" id="menu">
            <h2>Menu & settings</h2>
            <p>
              Open it from the gear icon in the quick bar, or from the Menu & settings bar
              under the file explorer.
            </p>
            <div className="docs-api-list">
              {menuItems.map(([name, text]) => (
                <div className="docs-api-item" key={name}>
                  <code>{name}</code>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="docs-section" id="floating">
            <h2>Floating extensions</h2>
            <div className="docs-api-list">
              {floating.map(([name, text]) => (
                <div className="docs-api-item" key={name}>
                  <code>{name}</code>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="docs-section" id="git">
            <h2>Git</h2>
            <p>
              The Git panel lists changed files. Tap a file to stage or unstage it. Pull
              and Push are blue, Commit is green, other actions are outlined. If Git asks who
              you are, a name and email dialog opens. You can also clone a repository from
              the panel.
            </p>
          </section>

          <section className="docs-section" id="ssh">
            <h2>SSH servers</h2>
            <p>
              Choose <strong>Menu, SSH, Connect</strong> to open a folder on your server. Files
              are loaded over SFTP and kept in a local cache, so a file fills in when you
              open it. Terminals and the Run button work on the server, and the Git panel runs
              git there.
            </p>
            <p>
              <strong>Server tools</strong> installs git and the language servers gopls, clangd,
              rust-analyzer and lua-language-server on the server. The <strong>Setup log</strong>
              shows what happened.
            </p>
          </section>

          <section className="docs-section" id="status">
            <h2>What works</h2>
            <ul>
              {works.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <h2>What is still missing</h2>
            <ul>
              {missing.map((item) => <li key={item}>{item}</li>)}
            </ul>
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

          <section className="docs-section">
            <h2>Building extensions?</h2>
            <p>
              The SDK lets extensions control the IDE: commands, views, editor, terminal,
              files, network and AI. See the <Link href="/docs">SDK documentation</Link>.
            </p>
          </section>
        </article>
      </div>

      <footer>
        Gratux Marketplace · <Link href="/">Extensions</Link> · <Link href="/docs">SDK docs</Link>
      </footer>
    </main>
  );
}
