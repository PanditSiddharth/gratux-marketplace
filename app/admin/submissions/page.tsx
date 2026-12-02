import Link from "next/link";
import { SubmissionActions } from "@/components/admin/SubmissionActions";
import { errorMessage } from "@/lib/http";
import { permissionIsDangerous } from "@/lib/gratux";
import { listSubmissions } from "@/lib/submissions";
import type { SubmissionRecord } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Submissions" };

function when(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function sizeLabel(bytes: number): string {
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function PackageCell({ submission }: { submission: SubmissionRecord }) {
  return (
    <>
      <b>{submission.name}</b>
      <div className="mono" style={{ color: "var(--muted)" }}>
        {submission.packageId} · v{submission.packageVersion}
      </div>
      <div style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
        {submission.type} · {submission.fileCount} files · {sizeLabel(submission.size)}
      </div>
      {submission.notes && <div style={{ color: "var(--muted)" }}>{submission.notes}</div>}
      {submission.warnings.map((w) => (
        <div key={w} style={{ color: "var(--warn)", fontSize: "0.82rem" }}>Warning: {w}</div>
      ))}
    </>
  );
}

function PermissionsCell({ submission }: { submission: SubmissionRecord }) {
  if (submission.permissions.length === 0) return <>none</>;
  return (
    <div className="row" style={{ gap: 4 }}>
      {submission.permissions.map((p) => (
        <span key={p} className={permissionIsDangerous(p) ? "tag danger" : "tag"}>{p}</span>
      ))}
    </div>
  );
}

export default async function AdminSubmissionsPage() {
  let pending: SubmissionRecord[] = [];
  let recent: SubmissionRecord[] = [];
  let problem = "";
  try {
    pending = await listSubmissions({ status: "pending", limit: 200 });
    recent = (await listSubmissions({ limit: 20 }))
      .filter((s) => s.status !== "pending")
      .slice(0, 10);
  } catch (e) {
    problem = errorMessage(e);
  }

  return (
    <main className="container page">
      <p><Link href="/admin">← Admin</Link></p>
      <div className="row" style={{ marginBottom: 18 }}>
        <h1 style={{ margin: 0 }}>Submissions</h1>
        <span className={pending.length ? "tag warn" : "tag"}>{pending.length} pending</span>
      </div>

      {problem && <div className="notice error">{problem}</div>}

      <div className="panel">
        <h2>Pending review</h2>
        {pending.length === 0 ? (
          <p style={{ color: "var(--muted)", margin: 0 }}>No submissions waiting for review.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Package</th>
                  <th>Submitted by</th>
                  <th>Permissions</th>
                  <th>Package file</th>
                  <th>Review</th>
                </tr>
              </thead>
              <tbody>
                {pending.map((s) => (
                  <tr key={s.id}>
                    <td><PackageCell submission={s} /></td>
                    <td>
                      <b>{s.submittedBy}</b>
                      {s.contact && <div style={{ color: "var(--muted)" }}>{s.contact}</div>}
                      <div style={{ color: "var(--muted)", fontSize: "0.82rem" }}>{when(s.createdAt)}</div>
                    </td>
                    <td><PermissionsCell submission={s} /></td>
                    <td>
                      <a href={`/api/admin/submissions/${encodeURIComponent(s.id)}/package`}>
                        Download .gxpkg
                      </a>
                      <div className="mono" style={{ color: "var(--muted)", wordBreak: "break-all", fontSize: "0.78rem" }}>
                        {s.hash.slice(0, 23)}…
                      </div>
                    </td>
                    <td><SubmissionActions id={s.id} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {recent.length > 0 && (
        <div className="panel">
          <h2>Recently reviewed</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Package</th><th>Status</th><th>Submitted by</th><th>Reviewed</th><th>Note</th></tr>
              </thead>
              <tbody>
                {recent.map((s) => (
                  <tr key={s.id}>
                    <td><PackageCell submission={s} /></td>
                    <td>
                      <span className={s.status === "approved" ? "tag ok" : "tag danger"}>{s.status}</span>
                      {s.extensionId && (
                        <div><Link href={`/admin/extensions/${encodeURIComponent(s.extensionId)}`}>Open extension</Link></div>
                      )}
                    </td>
                    <td>{s.submittedBy}</td>
                    <td>{s.reviewedAt ? when(s.reviewedAt) : "—"}</td>
                    <td>{s.reviewNote || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}
