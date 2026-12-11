"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";

type Props = {
  href: string;
  className?: string;
  /** id of the element that holds the installation steps */
  stepsId: string;
  children: ReactNode;
};

/**
 * A download link that first asks the student to read the installation steps.
 * The real download only starts after they tick the confirmation box.
 *
 * The modal is rendered through a portal into document.body so it never ends up
 * nested inside a <p> / <td> of the caller (invalid HTML + hydration errors).
 */
export function DownloadGate({ href, className, stepsId, children }: Props) {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    setReady(false);
  };

  const showSteps = () => {
    close();
    document.getElementById(stepsId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const download = () => {
    if (!ready) return;
    close();
    window.location.assign(href);
  };

  return (
    <>
      <a
        className={className}
        href={href}
        onClick={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
      >
        {children}
      </a>

      {open &&
        mounted &&
        createPortal(
          <div className="dg-backdrop" onClick={close}>
            <div
              className="dg-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dg-title"
              onClick={(e) => e.stopPropagation()}
            >
              <style>{css}</style>
              <h2 id="dg-title">Download se pehle ruko</h2>
              <p>
                Ye app Play Store se bahar ka APK hai. Play Protect ise rok sakta hai, aur <b>installation
                steps follow kiye bina app install nahi hoga.</b> Pehle neeche diye steps dekh lo:
                Play Protect pause karo, app install karo, phir Play Protect wapas ON karke scan chalao.
              </p>

              <label className="dg-check">
                <input type="checkbox" checked={ready} onChange={(e) => setReady(e.target.checked)} />
                Maine installation steps dekh liye hain
              </label>

              <div className="dg-actions">
                <button type="button" className="btn" onClick={showSteps}>
                  Pehle steps dekho
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={download}
                  disabled={!ready}
                  aria-disabled={!ready}
                  style={ready ? undefined : { opacity: 0.5, cursor: "not-allowed" }}
                >
                  Download karo
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

const css = `
.dg-backdrop { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 16px; background: rgba(0,0,0,.6); }
.dg-modal { width: 100%; max-width: 460px; max-height: 90vh; overflow: auto; padding: 20px; border: 1px solid var(--line); border-radius: var(--radius); background: var(--panel); color: var(--text); box-shadow: 0 10px 40px rgba(0,0,0,.4); }
.dg-modal h2 { margin: 0 0 10px; font-size: 1.25rem; }
.dg-modal p { color: var(--muted); margin: 0 0 14px; }
.dg-check { display: flex; align-items: flex-start; gap: 8px; margin: 0 0 16px; cursor: pointer; }
.dg-check input { margin-top: 4px; }
.dg-actions { display: flex; flex-wrap: wrap; gap: 10px; }
`;
