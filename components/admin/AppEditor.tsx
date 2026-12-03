"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Props {
  id: string;
  categorySuggestions: string[];
  initial: {
    name: string;
    publisher: string;
    description: string;
    longDescription: string;
    categories: string[];
    icon: string;
    sourceUrl: string;
    playStoreUrl: string;
    license: string;
    published: boolean;
  };
}

export function AppEditor({ id, initial, categorySuggestions }: Props) {
  const router = useRouter();
  const [fields, setFields] = useState({ ...initial, categories: initial.categories.join(", ") });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const url = `/api/admin/apps/${encodeURIComponent(id)}`;
  const update = (key: keyof typeof fields, value: string | boolean) =>
    setFields((current) => ({ ...current, [key]: value }));

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error || `Save failed (${response.status})`);
      setMessage({ kind: "ok", text: "Saved." });
      router.refresh();
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : String(error) });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete ${id}, every release, and every stored APK? This cannot be undone.`)) return;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(url, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || `Delete failed (${response.status})`);
      }
      router.replace("/admin");
      router.refresh();
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : String(error) });
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="panel">
      <h2>Listing</h2>
      {message && <div className={`notice ${message.kind}`}>{message.text}</div>}
      <div className="field">
        <label style={{ display: "flex", gap: 8, alignItems: "center", color: "var(--text)" }}>
          <input type="checkbox" checked={fields.published} onChange={(event) => update("published", event.target.checked)} />
          Published (at least one non-yanked release is also required)
        </label>
      </div>
      <div className="field">
        <label htmlFor="app-name">Name</label>
        <input id="app-name" required maxLength={120} value={fields.name} onChange={(event) => update("name", event.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="app-publisher">Publisher</label>
        <input id="app-publisher" required maxLength={120} value={fields.publisher} onChange={(event) => update("publisher", event.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="app-description">Short description</label>
        <textarea id="app-description" maxLength={500} value={fields.description} onChange={(event) => update("description", event.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="app-long">Long description</label>
        <textarea id="app-long" maxLength={20000} value={fields.longDescription} onChange={(event) => update("longDescription", event.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="app-categories">Categories</label>
        <input id="app-categories" type="text" list="app-category-list" value={fields.categories} onChange={(event) => update("categories", event.target.value)} />
        <datalist id="app-category-list">
          {categorySuggestions.map((category) => <option key={category} value={category} />)}
        </datalist>
      </div>
      <div className="field">
        <label htmlFor="app-source">Source URL</label>
        <input id="app-source" type="url" value={fields.sourceUrl} onChange={(event) => update("sourceUrl", event.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="app-play-store">Google Play URL</label>
        <input id="app-play-store" type="url" value={fields.playStoreUrl} onChange={(event) => update("playStoreUrl", event.target.value)} placeholder="https://play.google.com/store/apps/details?id=…" />
        <small style={{ color: "var(--muted)" }}>Set this for a store-only edition; it can be published without an APK release.</small>
      </div>
      <div className="field">
        <label htmlFor="app-license">License</label>
        <input id="app-license" maxLength={120} value={fields.license} onChange={(event) => update("license", event.target.value)} placeholder="GPL-3.0, Proprietary, …" />
      </div>
      <div className="field">
        <label htmlFor="app-icon">Icon URL (https or data:image)</label>
        <input id="app-icon" value={fields.icon} onChange={(event) => update("icon", event.target.value)} />
      </div>
      <div className="row">
        <button className="btn" type="submit" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
        <span className="spacer" />
        <button className="btn danger" type="button" onClick={remove} disabled={busy}>Delete app</button>
      </div>
    </form>
  );
}
