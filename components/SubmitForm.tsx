"use client";

import { useRef, useState } from "react";

interface SubmitResult {
  ok?: boolean;
  error?: string;
  id?: string;
  packageId?: string;
  version?: string;
  hash?: string;
  warnings?: string[];
}

export function SubmitForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch("/api/v1/submissions", { method: "POST", body: data });
      const body = (await res.json().catch(() => ({}))) as SubmitResult;
      setResult(res.ok ? body : { error: body.error || `Submission failed (${res.status})` });
      if (res.ok) formRef.current?.reset();
    } catch (err) {
      setResult({ error: err instanceof Error ? err.message : String(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={submit} className="panel">
      <h2>Submit an extension</h2>
      <p style={{ color: "var(--muted)" }}>
        Upload a <code>.gxpkg</code> (legacy <code>.gxp</code> also works). It is checked with the
        same rules as the Gratux app. Nothing is published automatically — the package stays
        pending until an admin reviews it.
      </p>

      {result?.error && <div className="notice error">{result.error}</div>}
      {result?.ok && (
        <div className="notice ok">
          Submitted <b>{result.packageId}</b> {result.version} for review.
          <div className="mono" style={{ wordBreak: "break-all", marginTop: 4 }}>{result.id}</div>
          {result.warnings?.map((w) => (
            <div key={w} style={{ color: "var(--warn)" }}>Warning: {w}</div>
          ))}
        </div>
      )}

      <div className="field">
        <label htmlFor="file">Package (.gxpkg, .gxp)</label>
        <input id="file" name="file" type="file" accept=".gxpkg,.gxp,.zip,application/zip" required />
        <div className="hint">Up to 4.4 MB through this form.</div>
      </div>
      <div className="field">
        <label htmlFor="submittedBy">Your name</label>
        <input id="submittedBy" name="submittedBy" type="text" maxLength={120} required placeholder="Your name or team" />
      </div>
      <div className="field">
        <label htmlFor="contact">Contact (optional)</label>
        <input id="contact" name="contact" type="text" maxLength={200} placeholder="Email or GitHub username" />
      </div>
      <div className="field">
        <label htmlFor="notes">Message / release notes (optional)</label>
        <textarea id="notes" name="notes" maxLength={2000} placeholder="What does this extension do? What changed in this version?" />
      </div>
      <button className="btn" type="submit" disabled={busy}>
        {busy ? "Submitting…" : "Submit for review"}
      </button>
    </form>
  );
}
