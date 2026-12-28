import Link from "next/link";
import type { Metadata } from "next";
import { COMPARED_ON, COMPARISONS } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Compare",
  description: "How Gratux compares with other Android coding apps, including where the other app is the better choice.",
  alternates: { canonical: "/compare" },
};

export default function ComparePage() {
  return (
    <main className="container page">
      <h1>How Gratux compares</h1>
      <p>Checked in {COMPARED_ON}. Each page says when to pick Gratux and when to pick the other app.</p>
      <div className="gx-list">
        {COMPARISONS.map((c) => (
          <Link key={c.slug} href={`/compare/${c.slug}`}>
            <h3>Gratux vs {c.other}</h3>
            <span>{c.verdict}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
