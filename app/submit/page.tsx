import Link from "next/link";
import { SubmitForm } from "@/components/SubmitForm";

export const metadata = { title: "Submit an extension" };

export default function SubmitPage() {
  return (
    <main className="container page">
      <p><Link href="/">← Marketplace</Link></p>
      <section className="hero" style={{ paddingTop: 8 }}>
        <h1>Submit an extension</h1>
        <p>
          Send a package for review. Once approved it will be listed in the marketplace and
          available to install from the Gratux app.
        </p>
      </section>

      <SubmitForm />

      <div className="panel">
        <h2>Before you submit</h2>
        <ul style={{ margin: 0, paddingLeft: 20, color: "var(--muted)" }}>
          <li><code>gratux.json</code> must be at the root of the zip (or inside one wrapper folder).</li>
          <li>The extension id, version, publisher and permissions must follow the app&apos;s rules.</li>
          <li>Bump the version for every new upload; an existing version cannot be replaced.</li>
          <li>Packages are downloaded and reviewed before anything is published.</li>
        </ul>
      </div>

      <div className="panel">
        <h2>Need to inspect a .gxpkg?</h2>
        <p style={{ color: "var(--muted)", marginBottom: 0 }}>
          A <code>.gxpkg</code> is a normal zip archive. Uploaded packages can be downloaded by the
          reviewer and opened with any zip tool to inspect <code>gratux.json</code> and the
          JavaScript/TypeScript files inside. Minified or compiled output may not match the original
          source project.
        </p>
      </div>
    </main>
  );
}
