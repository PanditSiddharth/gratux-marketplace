import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Permission names and scripting",
  description: "Android permission names for pro perm and scripting with pro.",
};

const intentPages =
  "wifi, bluetooth, nfc, display, sound, apps, battery, location, date, accessibility, vpn, airplane, developer, wireless, storage, keyboard, language, privacy, security, default-apps, internet-panel, volume-panel, wifi-panel, nfc-panel, notification-listeners, usage-access, dnd, overlay, install-apps, app-details, app-notifications";

const runtimePerms: [string, string][] = [
  ["camera, microphone", "Photos and audio."],
  ["location, location.background", "Precise or approximate location; all-the-time location (granted in App info after the first)."],
  ["contacts.read, contacts.write", "Contacts."],
  ["calendar", "Read and write the calendar."],
  ["sms.read, sms.send, sms.receive", "Text messages."],
  ["phone.state, calls.place, calls.log", "Phone state and number, placing and answering calls, call log."],
  ["sensors.body, sensors.background, activity", "Body sensors, activity recognition."],
  ["bluetooth, uwb, nearby.wifi", "Bluetooth (connect, scan, advertise), ultra-wideband, nearby Wi-Fi devices."],
  ["media, media.partial", "Photos, videos and audio; selected photos only (Android 14+)."],
  ["accounts, notifications.post", "Device accounts; posting notifications (Android 13+)."],
];

const specialPerms: [string, string][] = [
  ["storage.all", "All files access."],
  ["overlay", "Draw over other apps."],
  ["write.settings", "Modify system settings (brightness)."],
  ["install.apps", "Install unknown apps."],
  ["alarms.exact, fullscreen", "Exact alarms; full-screen intents (Android 14+)."],
  ["battery", "Ignore battery optimisation."],
  ["notifications.listen", "Notification access."],
  ["accessibility", "Accessibility service (screen control)."],
  ["usage.access, dnd", "Usage access; Do Not Disturb access."],
  ["vpn, device.admin", "VPN consent (network firewall); device admin (lock screen)."],
];

export default function DocPage() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">COMMANDS</p>
        <h1>Permission names and scripting</h1>
        <p>
          Names accepted by <code>pro perm</code>, and how to use <code>pro</code> in scripts.
        </p>
      </section>

      <nav className="docs-toc" aria-label="On this page">
        <a href="#names">Permission names</a>
        <a href="#scripting">Scripting</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#names">Permission names</a>
          <a href="#scripting">Scripting</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="names">
            <h2>Permission names for pro perm</h2>
            <p>
              These are the Android permissions that <code>pro perm allow|deny|request|status</code> accept. Use{" "}
              <code>all</code> for every one that this Android version supports. They are not the same as the{" "}
              <code>pro.*</code> permissions an extension declares; those are listed on the{" "}
              <Link href="/docs/pro#permissions">Gratux Pro page</Link>.
            </p>
            <h3>System dialog</h3>
            <div className="docs-api-list">
              {runtimePerms.map(([name, text]) => (
                <div className="docs-api-item" key={name}>
                  <code>{name}</code>
                  <p>{text}</p>
                </div>
              ))}
            </div>
            <h3>Settings page or system consent</h3>
            <div className="docs-api-list">
              {specialPerms.map(([name, text]) => (
                <div className="docs-api-item" key={name}>
                  <code>{name}</code>
                  <p>{text}</p>
                </div>
              ))}
            </div>
            <h3>pro intent settings pages</h3>
            <p>
              <code>{intentPages}</code>
            </p>
          </section>

          <section className="docs-section" id="scripting">
            <h2>Scripting with pro</h2>
            <p>
              Exit codes: <code>0</code> ok, <code>1</code> the command failed, <code>2</code> usage error,{" "}
              <code>3</code> the Gratux Pro app did not answer (is it running?). Output goes to stdout, errors to stderr.
              Inside a Kotlin engine script, <code>cli(&quot;device&quot;)</code> runs a pro command and throws when it fails.
            </p>
            <p>
              The same actions are available to extensions through the <Link href="/docs/pro/api">gratux.pro API</Link>.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
