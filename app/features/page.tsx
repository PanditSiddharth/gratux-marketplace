import Link from "next/link";
import { FEATURES, SUMMARY } from "@/lib/site-content";

export const metadata = { title: "Features", description: SUMMARY, alternates: { canonical: "/features" } };

export default function Features() {
  return (
    <main className="container page">
      <h1>Gratux features</h1>
      <p>{SUMMARY}</p>
      {FEATURES.map((f) => (
        <section key={f.slug} className="panel">
          <h2><Link href={`/features/${f.slug}`}>{f.title}</Link></h2>
          <p>{f.summary}</p>
          <ul>{f.points.map((p) => <li key={p}>{p}</li>)}</ul>
        </section>
      ))}
    </main>
  );
}
