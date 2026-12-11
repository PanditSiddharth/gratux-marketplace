"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

const mb = (n: number) => (n / 1024 / 1024).toFixed(1);

type Phase = "idle" | "uploading" | "processing" | "done" | "error";

export function PublishApkPanel({ id }: { id: string }) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const xhrRef = useRef<XMLHttpRequest | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState("");
  const [required, setRequired] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [loaded, setLoaded] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [message, setMessage] = useState("");

  const busy = phase === "uploading" || phase === "processing";
  const percent = file && file.size > 0 ? Math.min(100, (loaded / file.size) * 100) : 0;

  function start() {
    if (!file) return;
    if (required && !confirm("Ye release REQUIRED hogi: purane versions wale users update kiye bina app nahi chala payenge. Continue?")) return;

    const params = new URLSearchParams({ notes });
    if (required) params.set("required", "1");
    const xhr = new XMLHttpRequest();
    xhrRef.current = xhr;
    const startedAt = Date.now();
    setPhase("uploading");
    setLoaded(0);
    setMessage("");

    xhr.upload.onprogress = (event) => {
      setLoaded(event.loaded);
      setSpeed(event.loaded / Math.max(0.001, (Date.now() - startedAt) / 1000));
    };
    xhr.upload.onload = () => {
      setLoaded(file.size);
      setPhase("processing");
    };
    xhr.onerror = () => {
      setPhase("error");
      setMessage("Network error: upload beech me ruk gaya.");
    };
    xhr.onabort = () => {
      setPhase("idle");
      setMessage("Upload cancel kiya.");
    };
    xhr.onload = () => {
      let data: { error?: string; version?: string; versionCode?: number; unchanged?: boolean } = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        // non-JSON response (proxy error page)
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        setPhase("done");
        setMessage(
          data.unchanged
            ? `Ye release (${data.version}) pehle se published hai.`
            : `Published: ${data.version} (versionCode ${data.versionCode}).`,
        );
        setFile(null);
        setNotes("");
        setRequired(false);
        if (fileInput.current) fileInput.current.value = "";
        router.refresh();
      } else {
        setPhase("error");
        setMessage(data.error || `Request failed (${xhr.status})${xhr.status === 413 ? ": nginx client_max_body_size badhao" : ""}`);
      }
    };

    xhr.open("POST", `/api/app-upload/${encodeURIComponent(id)}?${params.toString()}`);
    xhr.setRequestHeader("Content-Type", "application/vnd.android.package-archive");
    xhr.send(file);
  }

  return (
    <div className="panel">
      <h2>Publish new release</h2>
      <p style={{ color: "var(--muted)" }}>
        Signed release APK chuno. Server <code>aapt</code> aur <code>apksigner</code> se version, signing certificate
        aur ABI verify karta hai, phir R2 par upload karke release add karta hai. versionCode pehle se bada hona chahiye.
      </p>

      <div style={{ display: "grid", gap: 10, maxWidth: 560 }}>
        <input
          ref={fileInput}
          type="file"
          accept=".apk,application/vnd.android.package-archive"
          disabled={busy}
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setPhase("idle");
            setMessage("");
          }}
        />
        <input
          type="text"
          placeholder="Release notes (kya badla)"
          value={notes}
          maxLength={2000}
          disabled={busy}
          onChange={(e) => setNotes(e.target.value)}
        />
        <label className="row" style={{ gap: 8 }}>
          <input type="checkbox" checked={required} disabled={busy} onChange={(e) => setRequired(e.target.checked)} />
          Required (force update)
        </label>

        {(busy || phase === "done") && file !== null || phase === "uploading" || phase === "processing" ? (
          <div>
            <div style={{ height: 12, borderRadius: 6, background: "var(--border, #333)", overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: `${phase === "processing" ? 100 : percent}%`,
                  background: "var(--accent, #4f8cff)",
                  transition: "width 0.15s linear",
                  opacity: phase === "processing" ? 0.6 : 1,
                }}
              />
            </div>
            <div style={{ color: "var(--muted)", marginTop: 6, fontSize: 13 }}>
              {phase === "uploading" && file &&
                `${percent.toFixed(1)}%  ·  ${mb(loaded)} / ${mb(file.size)} MB  ·  ${mb(speed)} MB/s`}
              {phase === "processing" && "Upload ho gaya. Server verify kar raha hai aur R2 par daal raha hai…"}
            </div>
          </div>
        ) : null}

        {message && (
          <div style={{ color: phase === "error" ? "var(--danger, #ff6b6b)" : "inherit" }} role="status">
            {message}
          </div>
        )}

        <div className="row" style={{ gap: 8 }}>
          <button className="btn" type="button" disabled={!file || busy} onClick={start}>
            {busy ? "Publishing…" : "Upload & publish"}
          </button>
          {phase === "uploading" && (
            <button className="btn ghost" type="button" onClick={() => xhrRef.current?.abort()}>
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
