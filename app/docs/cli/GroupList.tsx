import type { Group } from "./data";

export default function GroupList({ groups, prefix = "" }: { groups: Group[]; prefix?: string }) {
  return (
    <>
      {groups.map((g) => (
        <section className="docs-section" id={prefix + g.id} key={g.id}>
          <h2>{g.title}</h2>
          {g.note && <p>{g.note}</p>}
          <div className="docs-api-list">
            {g.commands.map(([command, text]) => (
              <div className="docs-api-item" key={command}>
                <code>{command}</code>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
