import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Extension examples",
  description: "Example Gratux extensions to learn from.",
};

const REPO = "https://github.com/PanditSiddharth/gratux-sdk";

const examples: [string, string][] = [
  ["Show something about the current file", "examples/word-count"],
  ["Edit files and build a panel", "examples/find-replace"],
  ["Preview a web page", "examples/html-runner"],
  ["Open videos", "examples/mp4-player"],
  ["Run commands over SSH", "examples/ssh-remote"],
  ["Add language support", "examples/language-python"],
  ["Make calls, read SMS (Gratux Pro)", "pro-examples/quick-call"],
];

export default function DocPage() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">GRATUX NATIVE SDK</p>
        <h1>Examples</h1>
        <p>
          Ready extensions you can copy and change.
        </p>
      </section>

      <div className="docs-layout">
        <article className="docs-content">
          <section className="docs-section" id="examples">
            <h2>Learn from examples</h2>
            <p>Open the example closest to what you want to build.</p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>You want to</th><th>Example</th></tr>
                </thead>
                <tbody>
                  {examples.map(([goal, folder]) => (
                    <tr key={folder}>
                      <td>{goal}</td>
                      <td><a href={`${REPO}/tree/main/${folder}`}>{folder}</a></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              All of them: <a href={`${REPO}/tree/main/examples`}>examples</a> and{" "}
              <a href={`${REPO}/tree/main/pro-examples`}>Pro examples</a>. What else can the SDK do? See the{" "}
              <Link href="/docs/reference/api">SDK reference</Link>. To see an HTML or WebView extension while you write
              it, use the <Link href="/docs/preview">Preview panel</Link>.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
