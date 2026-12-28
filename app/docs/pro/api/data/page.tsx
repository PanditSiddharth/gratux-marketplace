import type { Metadata } from "next";
import Link from "next/link";
import { groups } from "../groups";

export const metadata: Metadata = {
  title: "Pro API: data and apps",
  description: "Messages, calendar, media, notifications, apps and files.",
};

const shown = groups.filter((g) => ["messages", "calendar-media", "notifications", "apps-device", "files"].includes(g.id));

export default function DocPage() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">GRATUX PRO</p>
        <h1>Pro API: data and apps</h1>
        <p>
          Messages, calendar, media, notifications, apps and files.
        </p>
      </section>

      <nav className="docs-toc" aria-label="On this page">
        {shown.map((g) => (
          <a key={g.id} href={`#${g.id}`}>{g.title}</a>
        ))}
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          {shown.map((g) => (
            <a key={g.id} href={`#${g.id}`}>{g.title}</a>
          ))}
        </aside>

        <article className="docs-content">
          {shown.map((g) => (
            <section className="docs-section" id={g.id} key={g.id}>
              <h2>{g.title}</h2>
              <p>
                Permission: <code>{g.permission}</code>
              </p>
              {g.note && <p>{g.note}</p>}
              <div className="docs-api-list">
                {g.methods.map(([name, text]) => (
                  <div className="docs-api-item" key={name}>
                    <code>{name}</code>
                    <p>{text}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </article>
      </div>
    </main>
  );
}
