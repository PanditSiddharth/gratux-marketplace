"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DOCS, DOC_GROUPS, GROUP_INFO, activeDoc } from "./docs-map";
import styles from "./DocsNav.module.css";

/** Bar with every documentation page, shown above all /docs/* pages. */
export default function DocsNav() {
  const pathname = usePathname() ?? "";
  const current = activeDoc(pathname);

  return (
    <nav className={styles.wrap} aria-label="Documentation">
      <div className={styles.inner}>
        <Link href="/docs#map" className={styles.label} title="All documentation">
          DOCS
        </Link>
        {DOC_GROUPS.map((group) => (
          <div className={styles.group} key={group} role="group" aria-label={group}>
            <span className={styles.groupLabel}>{GROUP_INFO[group].short}</span>
            {DOCS.filter((d) => d.group === group).map((d) => {
              const active = current?.href === d.href;
              return (
                <Link
                  key={d.href}
                  href={d.href}
                  className={active ? `${styles.link} ${styles.active}` : styles.link}
                  aria-current={active ? "page" : undefined}
                  title={d.summary}
                >
                  {d.title}
                </Link>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}
