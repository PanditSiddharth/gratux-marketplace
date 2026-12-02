"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SubmissionActions({ id }: { id: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<"" | "approve" | "reject">("");
  const [error, setError] = useState("");

  async function act(action: "approve" | "reject") {
    setBusy(action);
    setError("");
    try {
      const res = await fetch(`/api/admin/submissions/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, reviewNote: note }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  return (
    <div style={{ minWidth: 220 }}>
      <input
        type="text"
        value={note}
        maxLength={2000}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Review note (optional)"
        aria-label="Review note"
      />
      <div className="row" style={{ marginTop: 6 }}>
        <button
          className="btn small"
          type="button"
          disabled={busy !== ""}
          onClick={() => act("approve")}
        >
          {busy === "approve" ? "Publishing…" : "Approve & publish"}
        </button>
        <button
          className="btn small danger"
          type="button"
          disabled={busy !== ""}
          onClick={() => act("reject")}
        >
          {busy === "reject" ? "Rejecting…" : "Reject"}
        </button>
      </div>
      {error && <div className="notice error" style={{ margin: "6px 0 0", padding: "6px 8px" }}>{error}</div>}
    </div>
  );
}
