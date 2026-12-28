import Link from "next/link";
import { notFound } from "next/navigation";
import { COMPARED_ON, COMPARISONS } from "@/lib/site-content";

type Props = { params: Promise<{ slug: string }> };

// From gratux/app: BootstrapInstaller.kt and android-api.sh.
const TERMUX_SUPPORT: [string, string][] = [
  ["Terminal and packages", "Termux terminal view, bash and core tools from the Termux Play Store bootstrap, packages through gtx (pkg and apt commands are mapped to it)"],
  ["Built-in termux-* commands", "clipboard get and set, toast, vibrate, battery status, notification, open URL, share text, torch, volume, Wi-Fi info, text to speech, wake lock, storage setup"],
];

export function generateStaticParams() {
  return COMPARISONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const c = COMPARISONS.find((x) => x.slug === slug);
  return c ? { title: `Gratux vs ${c.other}`, description: c.verdict, alternates: { canonical: `/compare/${slug}` } } : {};
}

export default async function ComparePage({ params }: Props) {
  const { slug } = await params;
  const c = COMPARISONS.find((x) => x.slug === slug);
  if (!c) notFound();
  return (
    <main className="container page">
      <h1>Gratux vs {c.other}</h1>
      <p>{c.verdict}</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Feature</th><th>Gratux</th><th>{c.other}</th></tr></thead>
          <tbody>
            {c.rows.map(([k, a, b]) => <tr key={k}><td><b>{k}</b></td><td>{a}</td><td>{b}</td></tr>)}
          </tbody>
        </table>
      </div>
      {c.other === "Termux" && (
        <>
          <h2>Termux features in Gratux</h2>
          <div className="table-wrap">
            <table>
              <tbody>
                {TERMUX_SUPPORT.map(([k, v]) => <tr key={k}><td><b>{k}</b></td><td>{v}</td></tr>)}
              </tbody>
            </table>
          </div>
        </>
      )}
      <h2>When Gratux is the better choice</h2>
      <p>{c.pickGratux}</p>
      <h2>When {c.other} is the better choice</h2>
      <p>{c.pickOther}</p>
      <p className="hint">
        Compared by the Gratux team in {COMPARED_ON}. {c.other} changes over time, so check its own pages:{" "}
        {c.sources.map((s) => <a key={s} href={s} rel="noopener noreferrer">{s} </a>)}
      </p>
      <p>
        Other comparisons:{" "}
        {COMPARISONS.filter((x) => x.slug !== c.slug).map((x) => <Link key={x.slug} href={`/compare/${x.slug}`}>Gratux vs {x.other} </Link>)}
      </p>
      <Link className="btn" href="/">Get Gratux</Link>
    </main>
  );
}
