"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { DOCS, DOC_GROUPS, GROUP_INFO, activeDoc, type DocGroup } from "./docs-map";
import styles from "./DocsNav.module.css";

/** `pinned` means opened by click or tap, so it stays open when the mouse moves away. */
type Open = { group: DocGroup; pinned: boolean } | null;

/** Bar shown above all /docs/* pages: one dropdown per documentation group. */
export default function DocsNav() {
  const pathname = usePathname() ?? "";
  const current = activeDoc(pathname);
  const [open, setOpen] = useState<Open>(null);
  const navRef = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const close = useCallback(() => {
    clearTimeout(timer.current);
    setOpen(null);
  }, []);

  useEffect(() => close(), [pathname, close]);
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const focused = document.activeElement;
      if (navRef.current?.contains(focused)) {
        focused?.closest("[data-group]")?.querySelector("button")?.focus();
      }
      close();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    <nav className={styles.wrap} aria-label="Documentation" ref={navRef}>
      <div className={styles.inner}>
        <Link href="/docs#map" className={styles.label} title="All documentation" onClick={close}>
          Docs
        </Link>
        {DOC_GROUPS.map((group, i) => {
          const expanded = open?.group === group;
          const id = `docs-menu-${i}`;
          return (
            <div
              key={group}
              className={styles.item}
              data-group
              // Hover is for the mouse only; touch and keyboard use click.
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                clearTimeout(timer.current);
                setOpen((o) => (o?.group === group ? o : { group, pinned: false }));
              }}
              onPointerLeave={(e) => {
                if (e.pointerType !== "mouse") return;
                timer.current = setTimeout(() => setOpen((o) => (o?.pinned ? o : null)), 180);
              }}
              onBlur={(e) => {
                const next = e.relatedTarget as Node | null;
                if (next && !e.currentTarget.contains(next)) setOpen((o) => (o?.group === group ? null : o));
              }}
            >
              <button
                type="button"
                className={current?.group === group ? `${styles.trigger} ${styles.active}` : styles.trigger}
                aria-expanded={expanded}
                aria-controls={id}
                onClick={() => {
                  clearTimeout(timer.current);
                  setOpen((o) => (o?.group === group && o.pinned ? null : { group, pinned: true }));
                }}
              >
                <span className={styles.long}>{group}</span>
                <span className={styles.short}>{GROUP_INFO[group].short}</span>
                <span className={styles.caret} aria-hidden="true" />
              </button>
              <div className={styles.menu} id={id} hidden={!expanded}>
                <div className={styles.panel}>
                  {DOCS.filter((d) => d.group === group).map((d) => (
                    <Link
                      key={d.href}
                      href={d.href}
                      className={styles.link}
                      aria-current={current?.href === d.href ? "page" : undefined}
                      onClick={close}
                    >
                      <span className={styles.title}>{d.title}</span>
                      <span className={styles.summary}>{d.summary}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
        {current && <span className={styles.here}>{current.title}</span>}
      </div>
    </nav>
  );
}
