"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * In priority order: when space runs out, the links at the end move into the "More" menu first.
 * All documentation pages sit behind the single "Docs" link: the bar that opens with it (DocsNav) lists
 * every docs page, so they are not repeated here.
 */
const LINKS: [string, string][] = [
  ["/apps", "Apps"],
  ["/pro", "Gratux Pro"],
  ["/pricing", "Pricing"],
  ["/docs", "Docs"],
  ["/submit", "Submit"],
  ["/privacy", "Privacy"],
  ["/api/v1/registry", "Registry API"],
  ["/admin", "Admin"],
];

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function SiteNav() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(LINKS.length);
  const [open, setOpen] = useState(false);
  const innerRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  // Work out how many links fit next to the brand. A hidden copy of every link is measured,
  // so the result is exact for whatever font and screen width the visitor has.
  const recompute = useCallback(() => {
    const inner = innerRef.current;
    const brand = brandRef.current;
    const measure = measureRef.current;
    if (!inner || !brand || !measure) return;

    const items = Array.from(measure.children) as HTMLElement[];
    const moreEl = items.pop();
    if (!moreEl) return;
    const widths = items.map((el) => el.getBoundingClientRect().width);
    const moreWidth = moreEl.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(measure).columnGap) || 18;

    const style = getComputedStyle(inner);
    const content = inner.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const available = content - brand.getBoundingClientRect().width - gap;

    const total = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1);
    if (total <= available) {
      setVisible(widths.length);
      return;
    }

    let used = 0;
    let count = 0;
    for (let i = 0; i < widths.length; i++) {
      const next = used + widths[i] + (i > 0 ? gap : 0);
      if (next + gap + moreWidth > available) break;
      used = next;
      count = i + 1;
    }
    setVisible(count);
  }, []);

  useIsoLayoutEffect(() => {
    recompute();
    const observer = new ResizeObserver(recompute);
    if (innerRef.current) observer.observe(innerRef.current);
    // Web fonts change the link widths once they load.
    document.fonts?.ready.then(recompute).catch(() => undefined);
    return () => observer.disconnect();
  }, [recompute]);

  // Close the menu after navigating.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // If the window grows and nothing is hidden any more, there is no menu left to keep open.
  useEffect(() => {
    if (visible >= LINKS.length) setOpen(false);
  }, [visible]);

  const shown = LINKS.slice(0, visible);
  const hidden = LINKS.slice(visible);
  // A section link stays marked on every page below it, so "Docs" is lit on /docs/engine too.
  const current = (href: string) =>
    pathname === href || (pathname ?? "").startsWith(href + "/") ? ("page" as const) : undefined;

  return (
    <header className="topbar">
      <div className="container topbar-inner" ref={innerRef}>
        <Link ref={brandRef} href="/" className="brand">
          Gratux<span> Marketplace</span>
        </Link>

        {shown.length > 0 && (
          <nav className="nav-links" aria-label="Main">
            {shown.map(([href, label]) => (
              <Link key={href} href={href} aria-current={current(href)}>
                {label}
              </Link>
            ))}
          </nav>
        )}

        {hidden.length > 0 && (
          <div className="nav-more" ref={moreRef}>
            <button
              type="button"
              className="nav-more-btn"
              aria-haspopup="true"
              aria-expanded={open}
              aria-controls="nav-more-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {visible === 0 ? "Menu" : "More"} <span aria-hidden="true">{open ? "▴" : "▾"}</span>
            </button>
            {open && (
              <div className="nav-dropdown" id="nav-more-menu">
                {hidden.map(([href, label]) => (
                  <Link key={href} href={href} aria-current={current(href)}>
                    {label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Invisible copy of all links, only used to measure how many fit. */}
        <div className="nav-measure" aria-hidden="true">
          <div className="nav-measure-row" ref={measureRef}>
            {LINKS.map(([href, label]) => (
              <span key={href}>{label}</span>
            ))}
            <span className="nav-more-btn">More ▾</span>
          </div>
        </div>
      </div>
    </header>
  );
}
