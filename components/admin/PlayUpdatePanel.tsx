"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type PlayUpdate = { version: string; versionCode: number; minVersionCode: number; notes: string };

/** Play Store edition: tell installed apps which version is live. No APK is uploaded. */
export function PlayUpdatePanel({ id, initial }: { id: string; initial?: PlayUpdate }) {
  const router = useRouter();
  const [version, setVersion] = useState(initial?.version ?? "");
  const [versionCode, setVersionCode] = useState(String(initial?.versionCode ?? ""));
  const [minVersionCode, setMinVersionCode] = useState(String(initial?.minVersionCode ?? 0));
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState("");

  async function save() {
    setStatus("Saving…");
    try {
      const res = await fetch(`/api/admin/apps/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playUpdate: { version, versionCode: Number(versionCode), minVersionCode: Number(minVersionCode), notes, date },
        }),
      });
      const body = await res.json().catch(() => ({}));
      setStatus(res.ok ? "Saved" : body.error || "Save failed");
      if (res.ok) router.refresh();
    } catch {
      setStatus("Save failed");
    }
  }

  const column = { display: "grid", gap: 6, marginBottom: 12 } as const;

  return (
    <div className="panel">
      <h2>Play Store update</h2>
      <p style={{ color: "var(--muted)" }}>
        Play par release poori tarah (100%) live hone ke baad hi yahan save karo.
      </p>
      <label style={column}>Version name
        <input value={version} onChange={(e) => setVersion(e.target.value)} placeholder="1.2.1" />
      </label>
      <label style={column}>Version code
        <input type="number" min={0} value={versionCode} onChange={(e) => setVersionCode(e.target.value)} />
      </label>
      <label style={column}>Is versionCode se purane builds block karo (0 = koi force update nahi)
        <input type="number" min={0} value={minVersionCode} onChange={(e) => setMinVersionCode(e.target.value)} />
      </label>
      <label style={column}>Release date (Play Store wali &quot;Updated on&quot;)
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <label style={column}>What changed (har line ek point; website ke /updates page par dikhega)
        <textarea rows={6} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      <button className="btn" type="button" onClick={save}>Save</button>{" "}
      <span style={{ color: "var(--muted)" }}>{status}</span>
    </div>
  );
}
