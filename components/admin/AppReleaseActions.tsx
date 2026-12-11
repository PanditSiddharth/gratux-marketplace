"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Props {
  id: string;
  version: string;
  yanked: boolean;
  notes: string;
  /** Mandatory update: older installed builds are blocked until they update. */
  required?: boolean;
}

export function AppReleaseActions({ id, version, yanked, notes, required = false }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const url = `/api/admin/apps/${encodeURIComponent(id)}/releases/${encodeURIComponent(version)}`;

  async function call(init: RequestInit) {
    setBusy(true);
    try {
      const response = await fetch(url, init);
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || `Request failed (${response.status})`);
      }
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  const patch = (body: object) =>
    call({ method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

  return (
    <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
      <button
        className="btn ghost small"
        type="button"
        disabled={busy}
        title="Required: users on an older build cannot run the app until they install this release"
        onClick={() => {
          const message = required
            ? `${id} ${version} ko "Required" se hatao?`
            : `${id} ${version} ko REQUIRED banao?\n\nIsse purane versions wale users app tab tak nahi chala payenge jab tak update install na karein.`;
          if (confirm(message)) void patch({ required: !required });
        }}
      >
        {required ? "Make optional" : "Make required"}
      </button>
      <button className="btn ghost small" type="button" disabled={busy} onClick={() => void patch({ yanked: !yanked })}>
        {yanked ? "Restore" : "Yank"}
      </button>
      <button
        className="btn ghost small"
        type="button"
        disabled={busy}
        onClick={() => {
          const updated = prompt("Release notes", notes);
          if (updated !== null) void patch({ notes: updated });
        }}
      >
        Edit notes
      </button>
      <button
        className="btn danger small"
        type="button"
        disabled={busy}
        onClick={() => {
          if (confirm(`Permanently delete ${id} ${version} and its APK?`)) void call({ method: "DELETE" });
        }}
      >
        Delete
      </button>
    </div>
  );
}
