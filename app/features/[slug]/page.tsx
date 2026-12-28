import Link from "next/link";
import { notFound } from "next/navigation";
import { FEATURES } from "@/lib/site-content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return FEATURES.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const f = FEATURES.find((x) => x.slug === slug);
  return f ? { title: `${f.title} for Android`, description: f.summary, alternates: { canonical: `/features/${slug}` } } : {};
}

export default async function FeaturePage({ params }: Props) {
  const { slug } = await params;
  const f = FEATURES.find((x) => x.slug === slug);
  if (!f) notFound();
  return (
    <main className="container page">
      <h1>{f.title} in Gratux</h1>
      <p>{f.summary}</p>
      <ul>{f.points.map((p) => <li key={p}>{p}</li>)}</ul>
      <p className="row">
        <Link className="btn" href="/">Get Gratux</Link>
        <Link className="btn ghost" href="/features">All features</Link>
        <Link className="btn ghost" href="/docs">Documentation</Link>
      </p>
    </main>
  );
}
