import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Git and SSH",
  description: "Use Git and SSH servers in Gratux IDE.",
};

export default function DocPage() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">USING GRATUX</p>
        <h1>Git and SSH</h1>
        <p>
          Version control and remote servers in Gratux IDE.
        </p>
      </section>

      <nav className="docs-toc" aria-label="On this page">
        <a href="#git">Git</a>
        <a href="#ssh">SSH</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#git">Git</a>
          <a href="#ssh">SSH</a>
        </aside>

        <article className="docs-content">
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
              rust-analyzer and lua-language-server on the server (from 2.0.0 also the Java, Kotlin, XML and Dart
              servers). The <strong>Setup log</strong>
              shows what happened.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
