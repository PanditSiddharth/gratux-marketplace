"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DOCS, activeDoc, docByHref } from "./docs-map";
import styles from "./DocsPager.module.css";

/**
 * Under every docs page: the previous and next page in reading order, and the pages that continue
 * this topic. Everything comes from docs-map.ts, so a page never has to repeat links by hand.
 */
export default function DocsPager() {
  const pathname = usePathname() ?? "";
  const current = activeDoc(pathname);
  if (!current) return null;

  const index = DOCS.indexOf(current);
  const prev = index > 0 ? DOCS[index - 1] : undefined;
  const next = index < DOCS.length - 1 ? DOCS[index + 1] : undefined;
  const related = current.related.map(docByHref).filter((d): d is NonNullable<typeof d> => !!d);

  return (
    <div className="container">
      <aside className={styles.pager} aria-label="Continue reading">
        <div className={styles.steps}>
          {prev && (
            <Link className={styles.step} href={prev.href} rel="prev">
              <span className={styles.hint}>← Previous</span>
              <span className={styles.title}>{prev.title}</span>
            </Link>
          )}
          {next && (
            <Link className={`${styles.step} ${styles.next}`} href={next.href} rel="next">
              <span className={styles.hint}>Next →</span>
              <span className={styles.title}>{next.title}</span>
            </Link>
          )}
        </div>

        {related.length > 0 && (
          <section className={styles.related} aria-label="Related pages">
            <h2>Related</h2>
            <div className={styles.relatedList}>
              {related.map((d) => (
                <Link className={styles.step} href={d.href} key={d.href}>
                  <span className={styles.title}>{d.title}</span>
                  <span className={styles.text}>{d.summary}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <p className={styles.home}>
          <Link href="/docs#map">All documentation</Link> · <Link href="/">Browse extensions</Link>
        </p>
      </aside>
    </div>
  );
}
