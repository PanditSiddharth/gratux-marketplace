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
  "Android (beta): React Native debug APKs build on the phone. Missing tools are installed in the terminal, and Run also starts Metro. Release builds are not supported yet.",
  "Samples (in the next app update): Android project, then Samples, lists sample apps by category from the gratux-samples repository on GitHub and builds and installs one.",
  "Floating quick bar: drag anywhere, snaps to edges and corners, resize, horizontal or vertical, collapse to a round button. Position and size are remembered.",
  "Docked at the top or bottom edge, the editor starts below (or ends above) the bar, so no code is hidden.",
  "Menu & settings from the gear icon in the quick bar or the bar under the file explorer.",
  "Git panel: staged and unstaged files, tap to stage or unstage, Pull, Push, Commit, Clone, and a name/email dialog when Git asks for an identity.",
  "Git over SSH: for an SSH folder the Git commands run on the server. An Install git button appears if git is missing.",
  "Language server install on the server for gopls, clangd, rust-analyzer, lua-language-server, and from 2.0.0 the Java, Kotlin, XML and Dart servers.",
  "Editor font size and default start folder in the menu.",
  "From 2.0.1 (next app update): the built-in AI and connected MCP clients can see what is on screen, open and resize the explorer, terminal and preview, and arrange the quick bars.",
  "From 2.0.1 (next app update): the AI can search and expand installed extensions, run their commands and answer their list and text popups. Passwords and Allow/Deny prompts stay with you.",
  "Extensions: install from the marketplace or from a .gxpkg file, with permission prompts.",
];

const missing: string[] = [
  "Android (2.0.0 beta): Compose preview shows still pictures, not a tappable app. Flutter projects need an SSH server. React Native and Capacitor have no server preview.",
  "A vertical quick bar docked to the left or right edge still floats over the code. Only a horizontal bar docked at the top or bottom reserves space.",
  "Editor font size is applied to the editor with CSS. If a build does not change the size, tell us which file you had open.",
  "Language providers registered by extensions (completion, hover, and so on) are stored, but not every one is wired into the editor UI yet.",
  "The editor shows one document at a time. Tabs switch files and save the old one first.",
  "Extensions are Gratux-native. VS Code extensions (VSIX) are not supported.",
  "The server install recipe needs root or passwordless sudo for system packages; otherwise it installs a private copy under ~/.gratux when it can.",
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
        <a href="#ai-control">AI screen control</a>
        <a href="#floating">Floating extensions</a>
        <a href="#android">Android development</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#start">Getting started</a>
          <a href="#quickbar">Quick bar</a>
          <a href="#menu">Menu & settings</a>
          <a href="#ai-control">AI screen control</a>
          <a href="#floating">Floating extensions</a>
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

          <section className="docs-section" id="android">
            <h2>Android development (2.0.0 beta)</h2>
            <ol>
              <li>Turn Android on from the Menu, or run <code>gratux android enable</code> in the terminal.</li>
              <li>Open a folder, ZIP or Git URL, or create a new project.</li>
              <li>Install the build tools when asked. They are large, so use Wi-Fi.</li>
              <li>Tap Run to build and install, or Build for an APK or AAB.</li>
            </ol>
            <p>
              <strong>Server build</strong> builds the same project on your own SSH server. Google’s build
              tools need an x86_64 server. It can also make a preview: pictures of Compose{" "}
              <code>@Preview</code> functions without parameters, or a web build of a Flutter app.
            </p>
          </section>

          <section className="docs-section" id="ai-control">
            <h2>AI screen control</h2>
            <p>From Gratux 2.0.1 (next app update), the built-in AI and connected MCP clients can:</p>
            <ul>
              <li>See what is on screen, and open and resize the explorer, terminal and preview.</li>
              <li>Arrange, move and dock the quick bars.</li>
              <li>Search and expand installed extensions, run their commands and answer their list and text popups.</li>
            </ul>
            <p>Passwords and Allow/Deny prompts are still answered only by you.</p>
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

          <section className="docs-section">
            <h2>Building extensions?</h2>
            <p>
              The SDK lets extensions control the IDE: commands, views, editor, terminal,
              files, network and AI. See the <Link href="/docs">SDK documentation</Link>.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
