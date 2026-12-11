"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";

export type Screenshot = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

/**
 * Play Store style screenshot strip: one horizontal, swipeable row that works on
 * every screen size, plus a full-screen viewer (arrows, swipe-free tap, Esc to close).
 */
export function ScreenshotGallery({ shots }: { shots: Screenshot[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const close = useCallback(() => setActive(null), []);
  const step = useCallback(
    (d: number) => setActive((i) => (i === null ? i : (i + d + shots.length) % shots.length)),
    [shots.length],
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [active, close, step]);

  if (!shots.length) return null;

  return (
    <>
      <style>{css}</style>

      <div className="sg-strip" role="list" aria-label="Screenshots" tabIndex={0}>
        {shots.map((s, i) => (
          <button
            key={s.src}
            type="button"
            role="listitem"
            className="sg-item"
            onClick={() => setActive(i)}
            aria-label={`Open screenshot ${i + 1} of ${shots.length}: ${s.alt}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.src}
              alt={s.alt}
              width={s.width}
              height={s.height}
              loading={i < 3 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
            />
          </button>
        ))}
      </div>

      {mounted &&
        active !== null &&
        createPortal(
          <div className="sg-backdrop" onClick={close} role="dialog" aria-modal="true" aria-label="Screenshot viewer">
            <button type="button" className="sg-close" onClick={close} aria-label="Close">
              ×
            </button>
            {shots.length > 1 && (
              <button
                type="button"
                className="sg-nav sg-prev"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                aria-label="Previous screenshot"
              >
                ‹
              </button>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="sg-full"
              src={shots[active].src}
              alt={shots[active].alt}
              onClick={(e) => e.stopPropagation()}
            />
            {shots.length > 1 && (
              <button
                type="button"
                className="sg-nav sg-next"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                aria-label="Next screenshot"
              >
                ›
              </button>
            )}
            <div className="sg-count" onClick={(e) => e.stopPropagation()}>
              {active + 1} / {shots.length} · {shots[active].alt}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

const css = `
.sg-strip {
  display: flex; gap: 12px; overflow-x: auto; padding: 2px 2px 12px;
  scroll-snap-type: x proximity; -webkit-overflow-scrolling: touch;
  overscroll-behavior-x: contain; scrollbar-width: thin;
}
.sg-item {
  flex: none; padding: 0; margin: 0; border: 1px solid var(--line); border-radius: 12px;
  background: var(--panel-2); overflow: hidden; cursor: zoom-in; scroll-snap-align: start;
  height: clamp(300px, 62vw, 440px);
}
.sg-item:focus-visible, .sg-strip:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.sg-item img { display: block; height: 100%; width: auto; max-width: none; }
.sg-item:hover { border-color: var(--accent); }

.sg-backdrop {
  position: fixed; inset: 0; z-index: 1100; display: grid; place-items: center;
  padding: 56px 56px 48px; background: rgba(0,0,0,.88);
}
.sg-full { max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; border-radius: 10px; }
.sg-close, .sg-nav {
  position: absolute; display: grid; place-items: center; border: 0; cursor: pointer;
  color: #fff; background: rgba(255,255,255,.14); border-radius: 999px; line-height: 1;
}
.sg-close:hover, .sg-nav:hover { background: rgba(255,255,255,.26); }
.sg-close { top: 12px; right: 12px; width: 40px; height: 40px; font-size: 1.7rem; }
.sg-nav { top: 50%; transform: translateY(-50%); width: 44px; height: 44px; font-size: 2rem; padding-bottom: 4px; }
.sg-prev { left: 8px; }
.sg-next { right: 8px; }
.sg-count { position: absolute; bottom: 14px; left: 0; right: 0; text-align: center; color: #cfcfd6; font-size: .82rem; padding: 0 16px; }

@media (max-width: 560px) {
  .sg-backdrop { padding: 56px 12px 48px; }
  .sg-nav { width: 38px; height: 38px; top: auto; bottom: 8px; transform: none; }
  .sg-prev { left: 12px; }
  .sg-next { right: 12px; }
}
`;
