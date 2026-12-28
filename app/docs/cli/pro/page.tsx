import type { Metadata } from "next";
import Link from "next/link";
import GroupList from "../GroupList";
import { proGroups } from "../data";

export const metadata: Metadata = {
  title: "pro commands",
  description: "Every pro terminal command in Gratux Pro.",
};

export default function DocPage() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">COMMANDS</p>
        <h1>pro commands</h1>
        <p>
          The <code>pro</code> command of <Link href="/docs/pro">Gratux Pro</Link>, group by group.
        </p>
      </section>

      <nav className="docs-toc" aria-label="On this page">
        {proGroups.map((g) => (
          <a key={g.id} href={`#${g.id}`}>{g.title}</a>
        ))}
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          {proGroups.map((g) => (
            <a key={g.id} href={`#${g.id}`}>{g.title}</a>
          ))}
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="pro-cli">
            <h2>pro: Gratux Pro</h2>
            <p>
              <code>pro help</code> prints the short list and <code>pro help &lt;group&gt;</code> a group. Relative file
              names are resolved from the folder you typed the command in.
            </p>
          </section>
          <GroupList groups={proGroups} />
        </article>
      </div>
    </main>
  );
}
