import type { Metadata } from "next";
import Link from "next/link";
import styles from "./pricing.module.css";

export const metadata: Metadata = {
  title: "Plans and pricing",
  description:
    "Gratux Pro is free for now. VPS plans with the Gratux Pro app included, and custom plans for bigger setups.",
};

/** Contact details: change them here and every button on the page follows. */
const CONTACT = {
  email: "mynmss3@gmail.com",
  phoneDisplay: "+91 63896 80622",
  phoneDial: "+916389680622",
  whatsapp: "916389680622",
};

function whatsappLink(message: string): string {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
}

function mailLink(subject: string): string {
  return `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}`;
}

type Plan = {
  name: string;
  badge: string;
  /** What the customer pays now ("Free" or an amount). */
  price: string;
  /** Show "/ month" next to the price. */
  monthly: boolean;
  /** Regular price, drawn with a line through it. */
  regular: string;
  saving: string;
  specs: string[];
  points: string[];
  cta: string;
  /**
   * Where the button goes. A plan with `href` is self-service (the free Pro plan: just download the app).
   * Without it the button opens WhatsApp with `message` already typed.
   * When payments are added later, point `href` of the paid plans at the checkout instead.
   */
  href?: string;
  message?: string;
  featured?: boolean;
};

const plans: Plan[] = [
  {
    name: "Pro plan",
    badge: "Free for now",
    price: "Free",
    monthly: false,
    regular: "₹299",
    saving: "Free for the first few months. Regular price ₹299 per month.",
    specs: ["Gratux Pro app"],
    points: [
      "The Gratux Pro app with every capability: all pro.* permissions and the gratux.pro API",
      "The pro command, the Kotlin engine and screen control",
      "Updates from this website",
    ],
    cta: "Download Gratux Pro",
    href: "/pro",
    featured: true,
  },
  {
    name: "VPS 6 GB",
    badge: "VPS plan",
    price: "₹399",
    monthly: true,
    regular: "₹799",
    saving: "You save ₹400 every month. Regular price ₹799 per month.",
    specs: ["6 GB RAM", "2 core CPU"],
    points: [
      "Your own VPS for builds, servers and test environments",
      "Gratux Pro app and the Pro plan included",
    ],
    cta: "Get VPS 6 GB on WhatsApp",
    message: "Hi, I want the VPS 6 GB plan (₹399 per month).",
  },
  {
    name: "VPS 8 GB",
    badge: "VPS plan",
    price: "₹549",
    monthly: true,
    regular: "₹1,200",
    saving: "You save ₹651 every month. Regular price ₹1,200 per month.",
    specs: ["8 GB RAM", "4 core CPU"],
    points: [
      "More memory and twice the cores for heavier builds",
      "Gratux Pro app and the Pro plan included",
    ],
    cta: "Get VPS 8 GB on WhatsApp",
    message: "Hi, I want the VPS 8 GB plan (₹549 per month).",
  },
];

const customIdeas: [string, string][] = [
  [
    "Build Android apps with AI",
    "Let AI write and build an Android app on your VPS, then install it on your phone and test it there.",
  ],
  [
    "Test on your own phone",
    "Build on the server, send the APK to your device and try it right away, with Gratux Pro on the phone.",
  ],
  [
    "Always-on projects",
    "Run bots, APIs, websites and long jobs on a server that stays online when your phone is off.",
  ],
  [
    "Bigger or special setups",
    "Need more RAM or CPU, a particular software stack, or help setting it all up? Tell us what you need.",
  ],
];

export default function PricingPage() {
  return (
    <main className="container page">
      <section className="hero">
        <p className="docs-eyebrow">PLANS AND PRICING</p>
        <h1>Plans for Gratux</h1>
        <p>
          The Gratux Pro app is free for now: download it and use it. Need a server as well? The VPS plans include
          Gratux Pro and cost less than half of the regular price during the launch offer. Prices are per month, in
          rupees.
        </p>
      </section>

      <div className={styles.plans}>
        {plans.map((plan) => (
          <section className={plan.featured ? `${styles.plan} ${styles.featured}` : styles.plan} key={plan.name}>
            <span className={styles.badge}>{plan.badge}</span>
            <h2 className={styles.planName}>{plan.name}</h2>

            <div className={styles.price}>
              <span className={styles.now}>{plan.price}</span>
              {plan.monthly && <span className={styles.per}>/ month</span>}
              <s className={styles.was} aria-label={`Regular price ${plan.regular} per month`}>
                {plan.regular}
              </s>
            </div>
            <p className={styles.save}>{plan.saving}</p>

            <div className={styles.specs}>
              {plan.specs.map((spec) => (
                <span key={spec}>{spec}</span>
              ))}
            </div>

            <ul className={styles.list}>
              {plan.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>

            {plan.href ? (
              <Link className={`btn ${styles.cta}`} href={plan.href}>
                {plan.cta}
              </Link>
            ) : (
              <a
                className={`btn ${styles.cta}`}
                href={whatsappLink(plan.message ?? `Hi, I want the ${plan.name} plan.`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {plan.cta}
              </a>
            )}
          </section>
        ))}
      </div>

      <section className={styles.custom} id="custom">
        <p className="docs-eyebrow">CUSTOM PRICING</p>
        <h2>A plan made for you</h2>
        <p>
          A VPS can do much more than host files. Tell us what you want to build and we will set up a plan and a price
          for it. For example:
        </p>
        <div className={styles.ideas}>
          {customIdeas.map(([title, text]) => (
            <div className={styles.idea} key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <div className="row">
          <a
            className="btn"
            href={whatsappLink("Hi, I want a custom plan. Here is what I need: ")}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ask for a custom price
          </a>
          <a className="btn ghost" href={mailLink("Custom plan for Gratux")}>
            Email us
          </a>
        </div>
      </section>

      <section className={styles.contact} id="contact">
        <h2>Contact</h2>
        <p>
          The Pro app needs no contact: just download it. For a VPS plan, a custom plan or any question, message us on
          WhatsApp, call, or send an email.
        </p>
        <div className={styles.contactRow}>
          <a
            className="btn"
            href={whatsappLink("Hi, I have a question about the Gratux plans.")}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
          <a className="btn ghost" href={`tel:${CONTACT.phoneDial}`}>
            Call {CONTACT.phoneDisplay}
          </a>
          <a className="btn ghost" href={mailLink("Gratux plans")}>
            {CONTACT.email}
          </a>
        </div>
        <p className={styles.details}>
          Phone and WhatsApp: <a href={`tel:${CONTACT.phoneDial}`}>{CONTACT.phoneDisplay}</a>
          <br />
          Email: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        </p>
      </section>

      <footer>
        Gratux Marketplace · <Link href="/pro">Gratux Pro</Link> · <Link href="/docs/pro">Pro overview</Link> ·{" "}
        <Link href="/docs">Docs</Link>
      </footer>
    </main>
  );
}
