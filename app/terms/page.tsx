
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms and conditions governing the use of the Gratux Android application.",
};

const updated = "December 28, 2026";

const sections = [
  {
    title: "1. Acceptance of Terms",
    content: (
      <p>
        By downloading, installing, accessing, or using Gratux ("App"), you
        agree to these Terms of Service ("Terms"). If you do not agree with
        these Terms, please discontinue using the App.
      </p>
    ),
  },
  {
    title: "2. About Gratux",
    content: (
      <p>
        Gratux is an Android-based development environment that provides
        features such as a code editor, terminal, file management, browser,
        Git tools, extensions, and AI-assisted functionality. Features may
        change, improve, or be discontinued through future updates.
      </p>
    ),
  },
  {
    title: "3. Eligibility",
    content: (
      <p>
        You must have the legal capacity to use the App under applicable laws.
        If you are below the age of legal majority in your jurisdiction, you
        should use the App with the involvement and permission of a parent or
        legal guardian.
      </p>
    ),
  },
  {
    title: "4. Acceptable Use",
    content: (
      <>
        <p>You agree not to use Gratux to:</p>
        <ul>
          <li>Perform illegal activities or violate applicable laws.</li>
          <li>Develop, distribute, or execute malicious software.</li>
          <li>Gain unauthorized access to systems, networks, or accounts.</li>
          <li>Disrupt, damage, or interfere with services or infrastructure.</li>
          <li>Violate the intellectual property or privacy rights of others.</li>
          <li>Abuse, exploit, or attempt to compromise the App or its services.</li>
        </ul>
        <p>
          You are responsible for all activities performed using the App,
          including commands executed through its terminal.
        </p>
      </>
    ),
  },
  {
    title: "5. Terminal and Development Tools",
    content: (
      <p>
        Gratux provides development tools that may allow you to execute
        commands, scripts, packages, and other code. You are solely
        responsible for reviewing and understanding commands and code before
        execution. Commands and scripts may modify or delete files, access
        resources, or affect your device and connected systems. Use these
        tools carefully and maintain appropriate backups.
      </p>
    ),
  },
  {
    title: "6. AI Features and API Keys",
    content: (
      <>
        <p>
          Gratux may allow users to connect third-party AI services using
          their own API keys. Users are responsible for obtaining valid API
          keys and complying with the applicable provider's terms, policies,
          and usage limits.
        </p>
        <p>
          AI prompts and related requests may be transmitted to the selected
          AI provider for processing. The provider's own privacy policy,
          retention practices, and terms govern its handling of that data.
        </p>
        <p>
          AI-generated responses may be inaccurate, incomplete, outdated, or
          unsuitable for particular purposes. You should independently verify
          important information and review generated code before using it.
        </p>
        <p>
          You are responsible for protecting your API keys and any charges
          or usage costs associated with your third-party provider accounts.
        </p>
      </>
    ),
  },
  {
    title: "6A. MCP Access",
    content: (
      <p>
        MCP access lets AI apps that you choose use your Gratux IDE through our relay server. You are
        responsible for keeping your MCP key secret, for what connected apps do, and for the actions
        you allow or auto-approve. Do not use the relay to reach devices you are not allowed to use or
        to overload the service. We may limit, block or stop relay access, and it may be unavailable
        at times.
      </p>
    ),
  },
  {
    title: "7. Third-Party Services and Extensions",
    content: (
      <p>
        The App may provide access to third-party websites, services,
        extensions, packages, repositories, and other resources. These
        services are not necessarily owned or controlled by Gratux.
        Your use of them is subject to their respective terms and privacy
        policies. We are not responsible for third-party content,
        availability, security, or practices.
      </p>
    ),
  },
  {
    title: "8. User Content and Intellectual Property",
    content: (
      <p>
        You retain ownership of content and code that you create, subject to
        any applicable third-party rights and licenses. You are responsible
        for ensuring that your content does not infringe the rights of
        others. You must also comply with the licenses applicable to
        third-party software, extensions, and packages you use.
      </p>
    ),
  },
  {
    title: "9. Privacy",
    content: (
      <p>
        Your use of Gratux is also subject to our Privacy Policy, which
        explains how information is handled by the App and relevant
        third-party services. Please review the Privacy Policy before using
        the App.
      </p>
    ),
  },
  {
    title: "10. Availability and Updates",
    content: (
      <p>
        We may update, modify, suspend, or discontinue any feature or part
        of Gratux at any time. We do not guarantee uninterrupted availability,
        compatibility with every device, or error-free operation.
      </p>
    ),
  },
  {
    title: "11. Disclaimer of Warranties",
    content: (
      <p>
        Gratux is provided on an "as is" and "as available" basis, to the
        extent permitted by applicable law. We make no warranties, express
        or implied, regarding reliability, accuracy, availability, fitness
        for a particular purpose, or suitability for your specific needs.
      </p>
    ),
  },
  {
    title: "12. Limitation of Liability",
    content: (
      <p>
        To the maximum extent permitted by applicable law, Gratux and its
        operators shall not be liable for indirect, incidental, special,
        consequential, or punitive damages, loss of data, loss of profits,
        service interruptions, or damages arising from the use or inability
        to use the App, third-party services, AI-generated content, or
        commands executed through the App.
      </p>
    ),
  },
  {
    title: "13. Suspension and Termination",
    content: (
      <p>
        We may restrict or discontinue access to the App or its features
        where reasonably necessary, including in cases of misuse, security
        risks, or violations of these Terms. You may stop using the App at
        any time by uninstalling it.
      </p>
    ),
  },
  {
    title: "14. Changes to These Terms",
    content: (
      <p>
        We may revise these Terms from time to time. Updated Terms will be
        published on this page with a revised effective date. Continued use
        of Gratux after changes take effect constitutes acceptance of the
        revised Terms, to the extent permitted by applicable law.
      </p>
    ),
  },
  {
    title: "15. Governing Law",
    content: (
      <p>
        These Terms shall be governed by the applicable laws of India,
        subject to any mandatory consumer protection laws applicable in
        your jurisdiction.
      </p>
    ),
  },
  {
    title: "16. Contact",
    content: (
      <p style={{ margin: 0 }}>
        If you have questions about these Terms, contact us at:
        <br />
        <strong>Email:</strong> <a href="mailto:mynmss3@gmail.com">mynmss3@gmail.com</a>
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <main className="container page">
      <p>
        <Link href="/">← Gratux Marketplace</Link>
      </p>

      <article className="panel" style={{ maxWidth: 1000, margin: "0 auto" }}>
        <h1 style={{ marginTop: 0, textAlign: "center" }}>Gratux Terms of Service</h1>
        <p style={{ color: "var(--muted)", textAlign: "center" }}>Last updated: {updated}</p>

        <p style={{ margin: "1.5em auto", maxWidth: "80ch" }}>
          These Terms of Service ("Terms") explain the rules and conditions
          applicable to your use of the Gratux Android application. By
          downloading, installing, accessing, or using Gratux, you agree to
          these Terms.
        </p>

        {sections.map((section) => (
          <section key={section.title} style={{ marginTop: 0 }}>
            <h2>{section.title}</h2>
            {section.content}
          </section>
        ))}
      </article>

      <footer style={{ marginTop: 32 }}>
        <Link href="/">Extensions</Link> · <Link href="/apps">Apps</Link> ·{" "}
        <Link href="/docs">SDK docs</Link>
      </footer>
    </main>
  );
}
