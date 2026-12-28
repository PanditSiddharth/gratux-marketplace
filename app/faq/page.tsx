import { FAQ } from "@/lib/site-content";

export const metadata = { title: "FAQ", description: "Answers about Gratux, the Android mobile IDE.", alternates: { canonical: "/faq" } };

export default function Faq() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
  };
  return (
    <main className="container page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h1>Gratux questions and answers</h1>
      {FAQ.map(([q, a]) => (
        <section key={q}><h2>{q}</h2><p>{a}</p></section>
      ))}
    </main>
  );
}
