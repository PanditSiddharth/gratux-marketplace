import type { Metadata } from "next";
import Link from "next/link";
import GroupList from "./GroupList";
import { gratuxGroups } from "./data";

export const metadata: Metadata = {
  title: "Commands",
  description: "The gratux terminal commands.",
};

export default function DocPage() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">COMMANDS</p>
        <h1>Commands</h1>
        <p>
          <code>gratux</code> controls the IDE and works in Gratux and Gratux Pro. The separate <Link href="/docs/cli/pro">pro commands</Link> exist only in Gratux Pro.
        </p>
      </section>

      <nav className="docs-toc" aria-label="On this page">
        {gratuxGroups.map((g) => (
          <a key={g.id} href={`#gratux-${g.id}`}>{g.title}</a>
        ))}
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          {gratuxGroups.map((g) => (
            <a key={g.id} href={`#gratux-${g.id}`}>{g.title}</a>
          ))}
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="gratux-cli">
            <h2>gratux: the IDE</h2>
            <p>
              In the app, <code>gratux help</code> prints the short list. These commands also work in the Play edition.
            </p>
          </section>
          <GroupList groups={gratuxGroups} prefix="gratux-" />
        </article>
      </div>
    </main>
  );
}
