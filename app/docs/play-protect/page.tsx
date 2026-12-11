import type { Metadata } from "next";
import Link from "next/link";
import { PlayProtectGuide } from "@/components/PlayProtectGuide";

export const metadata: Metadata = {
  title: "Play Protect guide",
  description:
    "Step by step: pause Google Play Protect, install a sideloaded app such as Gratux Pro, then turn Play Protect back on and scan.",
};

export default function PlayProtectPage() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">GUIDE</p>
        <h1>Play Protect guide</h1>
        <p>
          Play Store se bahar ki app (jaise <Link href="/pro">Gratux Pro</Link>) install karne ka poora
          process: pehle Play Protect pause karo, app install karo, phir Play Protect wapas ON karke scan
          chalao.
        </p>
      </section>

      <PlayProtectGuide />

      <footer>
        Gratux Marketplace · <Link href="/">Home</Link> · <Link href="/pro">Gratux Pro</Link> ·{" "}
        <Link href="/docs">SDK docs</Link>
      </footer>
    </main>
  );
}
