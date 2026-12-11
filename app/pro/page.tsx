import Link from "next/link";
import { PlayProtectGuide } from "@/components/PlayProtectGuide";
import { activeAppReleases } from "@/lib/registry";
import { getApp } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Gratux Pro",
  description:
    "Gratux Pro is the unrestricted edition of the Gratux mobile IDE: full Android permissions, Pro-only extensions, a device-level CLI and in-app updates.",
};

const PRO_APP_ID = "gratux-pro";

const rows: [string, string, string][] = [
  ["Where you get it", "Google Play", "Direct APK from this website (not on Google Play)"],
  ["Android package", "com.gratux", "com.gtxpro — installs next to Gratux, separate data and settings"],
  ["Code editor, terminal, Git, AI chat, LSP, previews", "Yes", "Yes — everything Gratux has, always in sync"],
  ["Android permissions", "Minimal set that Google Play policy allows", "Full set: SMS, call log, calls, contacts, notification access, location, camera, microphone, sensors, install/uninstall apps, all-files access, overlay, usage access"],
  ["Extensions from the marketplace", "Standard extensions", "Standard extensions plus Pro-only extensions"],
  ["Pro-only extensions (pro.* permissions)", "Not listed, cannot be installed", "Listed, installable, run with your explicit consent"],
  ["Extension API", "gratux.commands, window, fs, editor, terminal, network, ai …", "All of that plus gratux.pro (SMS, calls, contacts, notifications, apps, device, permissions)"],
  ["Terminal CLI", "gratux open, run, preview, git …", "All of that plus gratux perm, app, sms, calls, contacts, notifications, device"],
  ["Build, then install an app from the terminal", "No", "gratux app install app-debug.apk — build an Android app in Pro and install it from Pro"],
  ["Manage Android permissions", "Per-app system settings only", "gratux perm allow / deny / list for the app and per extension"],
  ["Updates", "Google Play", "In-app check on start (when online), changelog prompt, optional or mandatory updates"],
];

const proPermissions: [string, string][] = [
  ["pro.android.permissions", "Request, allow and deny Android permissions of Gratux Pro"],
  ["pro.sms.read / pro.sms.send", "Read and send text messages"],
  ["pro.calls.read / pro.calls.place", "Read the call log, start calls"],
  ["pro.contacts.read", "Read the contact list"],
  ["pro.notifications.read", "Read notifications posted by other apps"],
  ["pro.apps.install / pro.apps.manage", "Install APKs; list, launch and uninstall apps"],
  ["pro.device.info", "Device and system details"],
];

export default async function ProPage() {
  const record = await getApp(PRO_APP_ID).catch(() => null);
  const latest = record && record.published ? activeAppReleases(record)[0] : undefined;

  return (
    <main className="container page">
      <div className="row" style={{ gap: 16, alignItems: "center", marginBottom: 8 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/gratux-pro-icon.webp" alt="Gratux Pro icon" width={84} height={84} style={{ borderRadius: 20 }} />
        <div>
          <h1 style={{ margin: 0 }}>Gratux Pro</h1>
          <p style={{ margin: "4px 0 0", color: "var(--muted)" }}>
            The unrestricted edition of Gratux for people who build tools that talk to the Android device itself.
          </p>
        </div>
      </div>

      <div className="panel">
        {latest ? (
          <div className="row" style={{ gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <Link className="btn" href={`/apps/${PRO_APP_ID}`}>Download Gratux Pro {latest.version}</Link>
            <span style={{ color: "var(--muted)" }}>
              Android {latest.minSdk}+ · {(latest.size / 1024 / 1024).toFixed(1)} MB · released {latest.date}
            </span>
          </div>
        ) : (
          <p style={{ margin: 0 }}>The first Gratux Pro release is not published yet. Check back soon.</p>
        )}
        <p style={{ color: "var(--muted)", marginBottom: 0 }}>
          Gratux Pro is a sideloaded APK. Android will ask you to allow installs from your browser or file manager once.
          It installs alongside the Play Store Gratux and never touches its data.
        </p>
      </div>

      <section id="playprotect" style={{ marginTop: 20 }}>
        <h2>Install se pehle: Play Protect guide</h2>
        <p style={{ color: "var(--muted)" }}>
          Gratux Pro direct APK hai aur Google Play se nahi aata, isliye Play Protect install ke time warning de
          sakta hai. Ye har us app ke saath hota hai jo Play Store se bahar se install hoti hai. Iska matlab ye
          nahi ki ye file malicious hai, sirf ye ki Play Store ki review process se nahi guzri. Pro bahut saari
          device permissions maangta hai (SMS, calls, contacts, notifications, apps install/uninstall, all-files
          access), isliye warning aane ka chance zyada hai. Neeche ke steps follow karo, aur app sirf isi official
          site se download karo.
        </p>
        <PlayProtectGuide />
      </section>

      <div className="panel" id="compare">
        <h2>Gratux vs Gratux Pro</h2>
        <p style={{ color: "var(--muted)" }}>
          Gratux Pro is built from the same source as Gratux. Every feature added to Gratux appears in Pro, and Pro adds
          the device-level capabilities that Google Play does not allow in a store app.
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>&nbsp;</th><th>Gratux (Play Store)</th><th>Gratux Pro</th></tr>
            </thead>
            <tbody>
              {rows.map(([feature, gratux, pro]) => (
                <tr key={feature}>
                  <td><b>{feature}</b></td>
                  <td>{gratux}</td>
                  <td>{pro}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h2>Pro-only extensions</h2>
        <p style={{ color: "var(--muted)" }}>
          An extension that needs device access declares <code>pro.*</code> permissions in <code>gratux.json</code>.
          Gratux does not know these permissions, so such an extension is not listed in Gratux and cannot be installed
          there. Gratux Pro lists it in the extension manager. Example: a torch extension that switches the flashlight
          on and off only makes sense in Pro.
        </p>
        <pre className="install">{`{
  "id": "acme.smslab",
  "engines": { "gratux": "^1.0.0", "gratux-pro": "^1.0.0" },
  "permissions": ["commands.register", "pro.sms.read"]
}`}</pre>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Permission</th><th>What it allows</th></tr></thead>
            <tbody>
              {proPermissions.map(([name, what]) => (
                <tr key={name}><td className="mono">{name}</td><td>{what}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ color: "var(--muted)" }}>
          Extension authors: build with <code>@gratux/sdk</code> and call <code>gratux.pro.sms.list(10)</code>,{" "}
          <code>gratux.pro.apps.list()</code> and friends. Publish to this marketplace as usual; the registry hides
          Pro-only extensions from plain Gratux automatically. See the <Link href="/docs">SDK docs</Link>.
        </p>
      </div>

      <div className="panel">
        <h2>Terminal commands</h2>
        <pre className="install">{`gratux perm list
gratux perm allow camera sms.read calls.log notifications.listen
gratux perm allow all
gratux perm deny sms.read
gratux perm ext allow acme.smslab pro.sms.read

gratux app install app/build/outputs/apk/debug/app-debug.apk
gratux app list | launch <package> | uninstall <package>

gratux sms list 10      gratux calls list      gratux contacts
gratux notifications list      gratux device`}</pre>
      </div>

      <div className="panel">
        <h2>Safety and honesty</h2>
        <ul>
          <li>Android decides what an app may do. Runtime permission dialogs and special access (notification access, install unknown apps, all-files access) must be confirmed by you in Android. Pro asks, it never grants silently.</li>
          <li><code>pro.*</code> extension permissions are never auto-granted. You approve each one, and you can deny it later with <code>gratux perm ext deny</code>.</li>
          <li>Install Pro-only extensions only from authors you trust: they can read messages, calls and notifications once you allow it.</li>
          <li>Updates: when you are online, Pro checks for a new release at start and shows what changed. Some releases are marked <b>required</b> (security or data fixes). Pro will not run until a required update is installed.</li>
          <li>Only ever download Gratux Pro&apos;s APK from this site. The Play Protect warning during install is about the install source, not a claim that any particular copy is safe — that&apos;s still on you to trust the source.</li>
        </ul>
      </div>
    </main>
  );
}
