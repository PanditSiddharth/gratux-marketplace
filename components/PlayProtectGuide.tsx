"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";

/** Step screenshots live in public/docs/play-protect/step-1.jpg ... step-5.jpg */
const IMG_BASE = "/docs/play-protect";

type Step = {
  title: string;
  body: ReactNode;
  /** File name inside IMG_BASE */
  img?: string;
  imgAlt?: string;
  imgNote?: string;
};

type Phase = {
  id: "pause" | "install" | "enable";
  tab: string;
  heading: string;
  intro: ReactNode;
  steps: Step[];
  outro?: ReactNode;
};

const phases: Phase[] = [
  {
    id: "pause",
    tab: "1. Pause karo",
    heading: "Play Protect ko pause ya off karo",
    intro: (
      <>
        Ye sirf us app ko install karne ke liye hai jo Play Store se bahar ka hai. Kaam hote hi{" "}
        <b>step 3</b> (wapas enable) zaroor karna.
      </>
    ),
    steps: [
      {
        title: "Play Store kholo, profile icon par tap karo",
        body: "Play Store app open karo aur upar right corner me apni profile photo par tap karo.",
        img: "step-1.jpg",
        imgAlt: "Play Store home screen with the profile icon at the top right",
      },
      {
        title: "“Play Protect” par tap karo",
        body: "Jo menu khulega usme “Play Protect” select karo.",
        img: "step-2.jpg",
        imgAlt: "Play Store account menu with the Play Protect entry",
      },
      {
        title: "Settings (gear ⚙️) kholo",
        body: "Play Protect screen par upar right me gear icon dabao.",
        img: "step-3.jpg",
        imgAlt: "Play Protect screen with the settings gear at the top right",
      },
      {
        title: "“Scan apps with Play Protect” ko band karo",
        body: "Is option ke saamne wale toggle par tap karo. Screenshot me ye abhi ON hai; ise OFF karna hai.",
        img: "step-4.jpg",
        imgAlt: "Play Protect settings with Scan apps with Play Protect switched on",
      },
      {
        title: "Popup me “Pause” chuno",
        body: (
          <>
            “Pause app scanning instead?” popup aayega. <b>Pause</b> chuno: scanning agle din apne aap
            wapas ON ho jaati hai. <b>Turn off</b> chunoge to wo tab tak band rahegi jab tak aap khud ON
            na karo.
          </>
        ),
        img: "step-5.jpg",
        imgAlt: "Pause app scanning instead dialog with Pause and Turn off buttons",
      },
    ],
  },
  {
    id: "install",
    tab: "2. Example: Gratux Pro",
    heading: "Example: Gratux Pro install karna",
    intro: (
      <>
        Gratux Pro (<code>com.gtxpro</code>) Play Store par nahi hai, ye direct APK hai, isliye ise
        install karne ke liye upar wala step chahiye. Har phone me screens thodi alag dikh sakti hain.
      </>
    ),
    steps: [
      {
        title: "Sirf official site se download karo",
        body: (
          <>
            Phone ke browser me ye marketplace kholo, <Link href="/pro">Gratux Pro page</Link> par jao
            aur <b>Download Gratux Pro</b> button dabao. Kisi aur site ya WhatsApp forward se APK mat lo.
          </>
        ),
      },
      {
        title: "APK download hone do",
        body: "Browser “ye file harmful ho sakti hai” type ka warning de to Download anyway chuno, kyunki file humari official site se hai.",
      },
      {
        title: "Downloaded .apk par tap karo",
        body: "Browser ke downloads me ya Files app ke Downloads folder me gratux-pro wali .apk file kholo.",
      },
      {
        title: "“Install unknown apps” allow karo (ek baar)",
        body: "Android puchega ki is browser/file manager ko apps install karne doge ya nahi. Allow from this source ON karo, phir back aakar install screen par jao.",
      },
      {
        title: "Install dabao",
        body: "Install par tap karo. Agar ab bhi koi Play Protect warning aaye, install mat karo aur apne teacher ko screen dikhao.",
      },
      {
        title: "App kholo",
        body: "Gratux Pro normal Gratux ke saath alag app ki tarah install hota hai. Open karo. Permissions wo hi do jo class ke kaam ke liye zaroori hon.",
      },
    ],
  },
  {
    id: "enable",
    tab: "3. Wapas Enable + Scan",
    heading: "Install ke baad Play Protect wapas ON karo aur scan chalao",
    intro: (
      <>
        Pause ke dauran Play Protect Play Store se bahar ke apps ko scan nahi karta. Isliye install hone ke
        turant baad ise ON karke scan chalao, taaki naya app bhi check ho jaaye.
      </>
    ),
    steps: [
      {
        title: "Wahi raasta: Play Store → profile → Play Protect → ⚙️",
        body: "Upar ke step 1 se 3 jaisa hi: Play Store, profile icon, Play Protect, phir gear icon.",
      },
      {
        title: "“Scan apps with Play Protect” ko ON karo",
        body: "Toggle ON (neela) hona chahiye, bilkul is screenshot jaisa. “Improve harmful app detection” bhi ON rakho.",
        img: "step-4.jpg",
        imgAlt: "Play Protect settings with both switches on",
        imgNote: "Dono toggle ON hone chahiye.",
      },
      {
        title: "Back jao aur “Scan” dabao",
        body: "Play Protect main screen par Scan button dabao aur scan khatam hone do.",
        img: "step-3.jpg",
        imgAlt: "Play Protect screen with the Scan button",
      },
      {
        title: "Result dekho",
        body: (
          <>
            “No harmful apps found” dikhe to sab theek hai. Isme ab Gratux Pro bhi scan ho chuka hai
            (Recently scanned apps me dikhega).
          </>
        ),
      },
      {
        title: "Agar warning dikhe to ignore mat karo",
        body: "Play Protect kisi app ko flag kare to uska suggestion follow karo (jaise uninstall) aur teacher ko batao. “Install anyway” tab tak mat dabao jab tak teacher na bole.",
      },
    ],
    outro: <>Bas, ab Play Protect ON hai aur app scan ho chuka hai.</>,
  },
];

export function PlayProtectGuide() {
  const [active, setActive] = useState<Phase["id"]>("pause");
  const [done, setDone] = useState<Record<string, boolean>>({});

  const phase = phases.find((p) => p.id === active) ?? phases[0];
  const completed = phase.steps.filter((_, i) => done[`${phase.id}-${i}`]).length;
  const pct = Math.round((completed / phase.steps.length) * 100);
  const idx = phases.findIndex((p) => p.id === phase.id);
  const next = phases[idx + 1];

  return (
    <>
      <style>{css}</style>

      <div className="notice warn">
        <b>Zaroori:</b> Play Protect aapke phone ko harmful apps se bachata hai. Ise sirf class ke kaam ke
        liye, aur sirf official site se mili app install karne ke liye band karo. Kaam hote hi wapas ON
        karo.
      </div>

      <div className="row pp-tabs" role="tablist" aria-label="Guide sections">
        {phases.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === active}
            className={p.id === active ? "btn" : "btn ghost"}
            onClick={() => setActive(p.id)}
          >
            {p.tab}
          </button>
        ))}
      </div>

      <section className="panel" aria-labelledby="pp-heading">
        <h2 id="pp-heading">{phase.heading}</h2>
        <p style={{ color: "var(--muted)" }}>{phase.intro}</p>

        <div className="pp-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <div style={{ width: `${pct}%` }} />
        </div>
        <p className="hint">
          {completed} / {phase.steps.length} steps complete
        </p>

        <ol className="pp-steps">
          {phase.steps.map((s, i) => {
            const key = `${phase.id}-${i}`;
            const isDone = !!done[key];
            return (
              <li key={key} className={isDone ? "pp-step pp-done" : "pp-step"}>
                <span className="pp-num" aria-hidden="true">{i + 1}</span>
                <div className="pp-body">
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                  {s.img && (
                    <figure className="pp-shot">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`${IMG_BASE}/${s.img}`}
                        alt={s.imgAlt ?? s.title}
                        width={720}
                        height={1466}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.parentElement!.style.display = "none";
                        }}
                      />
                      {s.imgNote && <figcaption className="hint">{s.imgNote}</figcaption>}
                    </figure>
                  )}
                  <label className="pp-check">
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => setDone({ ...done, [key]: !isDone })}
                    />
                    Ho gaya
                  </label>
                </div>
              </li>
            );
          })}
        </ol>

        {phase.outro && completed === phase.steps.length && <div className="notice ok">{phase.outro}</div>}

        {next && (
          <div className="row" style={{ marginTop: 14 }}>
            <button type="button" className="btn" onClick={() => setActive(next.id)}>
              Aage: {next.tab}
            </button>
          </div>
        )}
      </section>
    </>
  );
}

const css = `
.pp-tabs { margin: 0 0 16px; }
.pp-bar { height: 8px; background: var(--panel-2); border: 1px solid var(--line); border-radius: 999px; overflow: hidden; }
.pp-bar > div { height: 100%; background: var(--ok); transition: width .2s; }
.pp-steps { list-style: none; margin: 14px 0 0; padding: 0; display: grid; gap: 12px; }
.pp-step { display: flex; gap: 14px; padding: 14px; border: 1px solid var(--line); border-radius: var(--radius); background: var(--panel-2); min-width: 0; }
.pp-done { border-color: var(--ok); }
.pp-done .pp-body { opacity: .75; }
.pp-num { flex: none; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; background: var(--accent); color: var(--accent-ink); }
.pp-done .pp-num { background: var(--ok); }
.pp-body { flex: 1; min-width: 0; }
.pp-body h3 { font-size: 1.02rem; margin: 3px 0 6px; }
.pp-body p { color: var(--muted); margin: 0 0 10px; }
.pp-shot { margin: 0 0 10px; }
.pp-shot img { display: block; width: 100%; max-width: 260px; height: auto; border: 1px solid var(--line); border-radius: 12px; }
.pp-check { display: inline-flex; align-items: center; gap: 8px; margin: 0; font-size: .9rem; color: var(--text); cursor: pointer; }
@media (max-width: 560px) { .pp-step { padding: 12px; gap: 10px; } }
`;
