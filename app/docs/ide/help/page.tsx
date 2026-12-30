import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "IDE status and troubleshooting",
  description: "What works in Gratux IDE and how to fix problems.",
};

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
  "Language server install on the server for gopls, clangd, rust-analyzer, lua-language-server, and from 2.0.0 the Java, Kotlin, XML and Dart servers.",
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

export default function DocPage() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">USING GRATUX</p>
        <h1>What works and troubleshooting</h1>
        <p>
          Current features, missing ones and common problems.
        </p>
      </section>

      <nav className="docs-toc" aria-label="On this page">
        <a href="#status">What works and what is missing</a>
        <a href="#help">Troubleshooting</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#status">What works and what is missing</a>
          <a href="#help">Troubleshooting</a>
        </aside>

        <article className="docs-content">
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
        </article>
      </div>
    </main>
  );
}
