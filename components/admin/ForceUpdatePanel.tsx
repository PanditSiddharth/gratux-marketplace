"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Props {
  id: string;
  /** Newest live (not yanked) release, if any. */
  latest?: { version: string; versionCode: number };
  /** Builds below this versionCode are blocked right now (0 = nobody). */
  minRequired: number;
  /** Versions currently marked required. */
  requiredVersions: string[];
}

export function ForceUpdatePanel({ id, latest, minRequired, requiredVersions }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function setRequired(versions: string[], required: boolean) {
    setBusy(true);
    try {
      for (const version of versions) {
        const response = await fetch(
          `/api/admin/apps/${encodeURIComponent(id)}/releases/${encodeURIComponent(version)}`,
          { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ required }) },
        );
        if (!response.ok) {
          const data = (await response.json().catch(() => ({}))) as { error?: string };
          throw new Error(data.error || `Request failed (${response.status})`);
        }
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
      router.refresh();
    }
  }

  const forced = Boolean(latest && minRequired >= latest.versionCode);

  return (
    <div className="panel">
      <h2>Force update</h2>
      <p style={{ color: "var(--muted)" }}>
        {forced
          ? `ON: everyone below ${latest?.version} must update before the app runs.`
          : minRequired > 0
            ? `Partly on: builds below versionCode ${minRequired} are blocked. Newer builds can press "Later".`
            : 'OFF: users see an update popup and can press "Later".'}
      </p>
      <div className="row">
        {latest && !forced && (
          <button
            className="btn"
            type="button"
            disabled={busy}
            onClick={() => {
              if (confirm(`Force everyone to install ${latest.version}? Older builds will stop working until updated.`)) {
                void setRequired([latest.version], true);
              }
            }}
          >
            Force install {latest.version}
          </button>
        )}
        {requiredVersions.length > 0 && (
          <button className="btn ghost" type="button" disabled={busy} onClick={() => void setRequired(requiredVersions, false)}>
            Turn force update off
          </button>
        )}
      </div>
    </div>
  );
}
