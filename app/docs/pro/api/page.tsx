import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Gratux Pro API",
  description:
    "The gratux.pro extension API: every group and method, the pro.* permission each one needs, selectors, results and examples.",
};

type Group = {
  id: string;
  title: string;
  permission: string;
  note?: string;
  methods: [string, string][];
};

const groups: Group[] = [
  {
    id: "messages",
    title: "SMS, calls and contacts",
    permission: "pro.sms.read, pro.sms.send, pro.sms.events, pro.calls.read, pro.calls.place, pro.contacts.read, pro.contacts.write",
    note: "Each call also needs the matching Android permission (sms.read, sms.send, sms.receive, calls.log, calls.place, contacts.read, contacts.write).",
    methods: [
      ["pro.sms.list(options?)", "Latest messages as { address, body, date, type }. Needs pro.sms.read."],
      ["pro.sms.send(number, text)", "Send a text message. Needs pro.sms.send."],
      ["pro.sms.events(options?)", "Messages that arrived since the app started. Kept in memory only. Needs pro.sms.events."],
      ["pro.calls.list(options?)", "Call log as { number, type, date, durationSeconds }. Needs pro.calls.read."],
      ["pro.calls.dial(number)", "Start a phone call. Needs pro.calls.place."],
      ["pro.contacts.list(options?)", "Contacts as { name, number }. Needs pro.contacts.read."],
      ["pro.contacts.search(query)", "Name contains query. Needs pro.contacts.read."],
      ["pro.contacts.add(name, number)", "Add a contact. Needs pro.contacts.write."],
      ["pro.contacts.delete(name)", "Deletes every contact with exactly this name. Needs pro.contacts.write."],
    ],
  },
  {
    id: "calendar-media",
    title: "Calendar and media",
    permission: "pro.calendar, pro.media.read",
    methods: [
      ["pro.calendar.list()", "Calendars on the device."],
      ["pro.calendar.events(days?)", "Upcoming events."],
      ["pro.calendar.add({ title, start, minutes?, calendarId? })", "start is yyyy-MM-dd HH:mm in the device time zone."],
      ["pro.calendar.delete(eventId)", "Delete one event."],
      ["pro.media.list({ kind?, limit? })", "kind is images (default), videos or audio. Needs pro.media.read."],
      ["pro.media.export({ id, kind })", "Copies the item into the Gratux Pro captures folder. output says where."],
    ],
  },
  {
    id: "notifications",
    title: "Notifications",
    permission: "pro.notifications.read, pro.notifications.reply",
    note: "Also needs Notification access enabled in Android settings (pro perm allow notifications.listen).",
    methods: [
      ["pro.notifications.list(options?)", "Current notifications as { package, title, text }. Needs pro.notifications.read."],
      ["pro.notifications.show(key)", "Details of one notification. key is the list number or the notification key."],
      ["pro.notifications.events(options?)", "Recent posted and removed events."],
      ["pro.notifications.reply(key, text)", "Inline reply, only for notifications that offer one. Needs pro.notifications.reply."],
      ["pro.notifications.click(key, action?)", "Fire the n-th action (1-based) of a notification."],
      ["pro.notifications.dismiss(key)", "Dismiss one notification."],
    ],
  },
  {
    id: "apps-device",
    title: "Apps, device and Android permissions",
    permission: "pro.apps.manage, pro.apps.install, pro.device.info, pro.android.permissions",
    methods: [
      ["pro.apps.list({ all? })", "Installed apps as { package, label, system }. all includes system apps. Needs pro.apps.manage."],
      ["pro.apps.info(package)", "Version and last update."],
      ["pro.apps.launch(package)", "Start an app."],
      ["pro.apps.uninstall(package)", "Opens the system uninstall dialog; the user confirms."],
      ["pro.apps.install(apkPath)", "The system installer asks the user to confirm. Needs pro.apps.install."],
      ["pro.device.info()", "edition, editionVersion, package, android, sdk, manufacturer, model, abis. Needs pro.device.info."],
      ["pro.permissions.list()", "Android permissions as { name, label, supported, granted, policy }."],
      ["pro.permissions.request(names)", "Shows the Android permission dialogs or settings pages. The user decides."],
    ],
  },
  {
    id: "access",
    title: "Screen control (accessibility)",
    permission: "pro.access",
    note: "Needs the Gratux Pro Accessibility Service enabled by the user in Android settings. On a sideloaded Android 13+ app also choose Allow restricted settings in App info. Android blocks secure screens (banking, password fields) from reads and screenshots.",
    methods: [
      ["pro.access.status()", "enabled and connected."],
      ["pro.access.tree() / treeJson()", "On-screen nodes with #n, class, label, id, bounds and flags. treeJson returns a JSON array."],
      ["pro.access.text()", "All visible text."],
      ["pro.access.app() / windows()", "Foreground package; visible windows."],
      ["pro.access.find(selector) / exists(selector)", "Rows of matching nodes; true or false."],
      ["pro.access.wait(selector, secs?) / waitGone(selector, secs?)", "Wait until an element is on screen or gone."],
      ["pro.access.waitApp(package, secs?)", "Wait until a package is in the foreground."],
      ["pro.access.waitEvent(kind?, secs?)", "Next event. kind is window, click, text or toast."],
      ["pro.access.events(n?) / clearEvents()", "Last events, up to 300, memory only."],
      ["pro.access.click(selector)", "Click the element (or the nearest clickable parent)."],
      ["pro.access.type(selector, text)", "Set the text of a field. Use the selector focus for the focused field."],
      ["pro.access.focus / clear / selectAll / copy / cut / paste (selector)", "Text field actions."],
      ["pro.access.scroll(direction) / scrollTo(selector, direction?)", "Scroll once, or until the element appears."],
      ["pro.access.longPress(selector, ms?)", "Long-press an element."],
      ["pro.access.tap / doubleTap(x, y)", "Tap or double-tap at a point."],
      ["pro.access.longPressAt(x, y, ms?)", "Long-press at a point."],
      ["pro.access.swipe / drag(x1, y1, x2, y2, ms?)", "Swipe, or press-hold-drag."],
      ["pro.access.pinch(direction)", "in or out."],
      ["pro.access.back / home / recents / notifications / quickSettings / lock / power()", "System actions."],
      ["pro.access.split()", "Toggle split screen."],
      ["pro.access.systemShot()", "System screenshot action; the OS saves it."],
      ["pro.access.screenshot()", "Screenshot through the service (Android 11+). Saved to the captures folder; output says saved <path>."],
    ],
  },
  {
    id: "system",
    title: "System controls",
    permission: "pro.system",
    note: "Each call also needs its own Android permission or special access. wifi scan, suggest and forget, and bluetooth scan, connect and advertise are not here: they need pro.hardware.",
    methods: [
      ["pro.system.usage(...args)", "Per-app usage, or the foreground app. Needs usage.access."],
      ["pro.system.clipboard(...args)", "get or set. Android lets only the foreground app read the clipboard."],
      ["pro.system.vibrate(ms?)", "10 to 5000 ms."],
      ["pro.system.torch(on)", "Flashlight."],
      ["pro.system.location(...args)", "Last location, or now for a fresh fix. Needs location."],
      ["pro.system.battery()", "Level, charging, temperature, voltage."],
      ["pro.system.wifi(...args) / bluetooth(...args)", "Read-only info. list scans results for wifi."],
      ["pro.system.sensors(...args)", "List sensors, or read one."],
      ["pro.system.volume(...args) / brightness(...args)", "Read or set. brightness needs write.settings."],
      ["pro.system.dnd(mode)", "off, on, priority or alarms. Needs dnd."],
    ],
  },
  {
    id: "intent",
    title: "Links, settings pages and intents",
    permission: "pro.intent",
    note: "Phone calls are refused here (use pro.calls.dial). Opening a screen never presses anything in it; combine with pro.access to click.",
    methods: [
      ["pro.intent.view(uri, ...args)", "Open a link, deep link or content:// URI."],
      ["pro.intent.sendTo(uri, ...args)", "mailto: or smsto:. The target app shows its compose screen; nothing is sent."],
      ["pro.intent.send(text, package?)", "Share text. package limits the target app."],
      ["pro.intent.settings(name, package?)", "Open an Android settings page by name, for example wifi or accessibility. See the Commands page for names."],
      ["pro.intent.start(action, ...args)", "Start an activity. args are the options of pro intent start."],
      ["pro.intent.broadcast(action, ...args)", "Send a broadcast."],
      ["pro.intent.resolve(action, ...args)", "List the apps that can handle an intent."],
    ],
  },
  {
    id: "shell",
    title: "Privileged shell (Shizuku)",
    permission: "pro.shell",
    note: "Almost full control of the phone. Needs Shizuku running and pro priv setup done once. Allow it only for extensions you fully trust.",
    methods: [
      ["pro.shell.status()", "shell ready when Shizuku is running and allowed."],
      ["pro.shell.run(command)", "One command with shell-user rights (uid 2000), 30 s limit."],
      ["pro.shell.allowAll() / selfGrant() / enableAccess()", "Grant every Pro permission to the app; grant WRITE_SECURE_SETTINGS, READ_LOGS and DUMP; turn on the Accessibility Service without Settings."],
      ["pro.shell.grant / revoke(permission, package?)", "Grant or revoke a permission without a dialog."],
      ["pro.shell.appops(package, op, mode)", "mode is allow, deny, ignore, default or foreground."],
      ["pro.shell.toggle(name, on)", "wifi, data, bluetooth, nfc, airplane, location, rotate or stayawake."],
      ["pro.shell.input.tap / longPress / swipe / text / key", "System-wide input."],
      ["pro.shell.screencap()", "Real screen capture into the captures folder."],
      ["pro.shell.logcat(n?) / dumpsys(service)", "Last n log lines (1 to 1000); dumpsys output."],
      ["pro.shell.install(apkPath)", "Silent install. The APK must be readable by the shell user (shared storage or /data/local/tmp)."],
      ["pro.shell.uninstall / forceStop / clear / disable / enable(package)", "App management. clear deletes the app's data."],
    ],
  },
  {
    id: "capture",
    title: "Camera, microphone and screen capture",
    permission: "pro.capture.camera, pro.capture.microphone, pro.capture.screen, pro.capture.hold",
    note: "The user sees an ongoing notification during a capture, and Android asks for consent on every screen capture. Files are always written to the Gratux Pro captures folder; an extension cannot choose the location.",
    methods: [
      ["pro.camera.list() / photo({ front? })", "Cameras; take a photo. Needs the camera Android permission."],
      ["pro.mic.record({ seconds? })", "1 to 600 seconds, default 5. Needs the microphone Android permission."],
      ["pro.screen.shot()", "Screenshot. The system consent dialog appears every time."],
      ["pro.screen.record({ seconds? })", "1 to 300 seconds, default 5, no audio."],
      ["pro.hold.start(type) / stop() / status()", "A visible foreground service that keeps the app alive. type is datasync, location or connected. Stops by itself after 5 hours."],
    ],
  },
  {
    id: "security",
    title: "Lock, firewall and biometrics",
    permission: "pro.security.admin, pro.security.vpn, pro.security.biometric",
    methods: [
      ["pro.admin.status() / lock()", "Lock the screen. It cannot wipe data or change passwords. The user turns device admin on or off (pro admin enable)."],
      ["pro.vpn.status() / block(packages) / stop()", "Local VPN that blocks the named apps. packages is required: an extension can never block all apps. Needs the vpn consent."],
      ["pro.biometric.status() / auth({ reason? })", "Fingerprint, face or screen-lock prompt. Resolves on success, rejects otherwise."],
    ],
  },
  {
    id: "hardware",
    title: "Hardware",
    permission: "pro.hardware",
    note: "Each call also needs its own Android permission.",
    methods: [
      ["pro.hardware.bleScan({ seconds? })", "BLE scan, 1 to 30 seconds, default 8."],
      ["pro.hardware.bleConnect(address)", "Connect, list GATT services, disconnect."],
      ["pro.hardware.bleAdvertiseStart() / bleAdvertiseStop()", "Advertise the device name for up to 3 minutes."],
      ["pro.hardware.wifiScan()", "Wi-Fi scan."],
      ["pro.hardware.nfcStatus()", "NFC state. Tag reading and writing are not available."],
      ["pro.hardware.usbList() / usbAccessories() / usbInfo(name) / usbRequest(name)", "USB devices; usbRequest shows the system permission dialog."],
      ["pro.hardware.wakelockAcquire({ seconds? }) / wakelockRelease() / wakelockStatus()", "Keep the CPU awake, 1 to 3600 seconds, default 600."],
      ["pro.companion.list() / associate(...args) / remove(...args)", "Companion devices."],
    ],
  },
  {
    id: "files",
    title: "File picker, write and share",
    permission: "pro.storage.picker, pro.files.write, pro.files.share",
    note: "The user chooses files and folders in the system picker; the extension only gets what was chosen. Source files must be regular files inside the Gratux Pro home, so an extension cannot push the app's private data elsewhere.",
    methods: [
      ["pro.storage.pick({ mime? }) / pickDir() / create(name, { mime? })", "Open the picker; returns a uri. Needs pro.storage.picker."],
      ["pro.storage.grants() / list(folderUri) / read(uri) / release(uri)", "Granted uris, folder listing, copy a document into the captures folder, give up a grant."],
      ["pro.files.write(path, uri)", "Overwrite a picked document with a file. Needs pro.files.write."],
      ["pro.files.put(path, folderUri, name?)", "Create a file inside a picked folder."],
      ["pro.files.saveMedia(path, kind?)", "Save to Pictures, Movies or Music under Gratux Pro."],
      ["pro.files.share(path, mime?) / open(path, mime?)", "Android share sheet; open in another app. Needs pro.files.share."],
    ],
  },
];

export default function ProApiDocs() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">GRATUX PRO</p>
        <h1>The gratux.pro API</h1>
        <p>
          Everything a Gratux Pro extension can do through <code>pro</code> from <code>@gratux/sdk</code>. Each
          method needs a <code>pro.*</code> permission in the manifest, the user&apos;s consent, and where it applies the
          matching Android permission.
        </p>
        <div className="row">
          <Link className="btn" href="/docs/pro">Gratux Pro</Link>
          <Link className="btn ghost" href="/docs/cli">Commands and permission names</Link>
        </div>
      </section>

      <nav className="docs-toc" aria-label="Pro API sections">
        <a href="#basics">Basics</a>
        {groups.map((g) => (
          <a key={g.id} href={`#${g.id}`}>{g.title}</a>
        ))}
        <a href="#example">Example</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>On this page</strong>
          <a href="#basics">Basics</a>
          {groups.map((g) => (
            <a key={g.id} href={`#${g.id}`}>{g.title}</a>
          ))}
          <a href="#example">Example</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="basics">
            <h2>Basics</h2>
            <ul>
              <li>
                <code>pro</code> exists only in Gratux Pro. In the Play edition it is <code>undefined</code>, so check
                it before use if your extension also runs there.
              </li>
              <li>
                Most methods resolve to <code>{`{ ok: true, output: string }`}</code>, where <code>output</code> is the
                text the matching <Link href="/docs/cli">pro command</Link> prints. Methods that return data (sms,
                calls, contacts, notifications, apps, device, permissions) return typed objects.
              </li>
              <li>
                A call is allowed only when: the extension declared the permission and the user granted it; the user has
                not denied it for this extension (<code>pro perm ext deny</code>) or for the app (
                <code>pro perm deny</code>); and Android itself granted the matching permission.
              </li>
              <li>
                A selector is <code>#n</code> (from <code>tree</code>), <code>id=</code>, <code>desc=</code>,{" "}
                <code>class=</code>, <code>text=</code> or plain text. Add <code>@N</code> for the N-th match, for example{" "}
                <code>text=Save@1</code>.
              </li>
              <li>
                Methods never take an output path. Screenshots, photos and recordings always land in the Gratux Pro
                captures folder and <code>output</code> says <code>saved &lt;path&gt;</code>.
              </li>
              <li>
                <code>options.limit</code> is 1 to 200 and defaults to 20.
              </li>
            </ul>
            <div className="notice">
              No <code>pro.engine</code> API exists. The Kotlin engine is started by the user from the terminal or by an
              enabled module, never by an extension. See <Link href="/docs/pro#engine">the engine section</Link>.
            </div>
          </section>

          {groups.map((g) => (
            <section className="docs-section" id={g.id} key={g.id}>
              <h2>{g.title}</h2>
              <p>
                Permission: <code>{g.permission}</code>
              </p>
              {g.note && <p>{g.note}</p>}
              <div className="docs-api-list">
                {g.methods.map(([name, text]) => (
                  <div className="docs-api-item" key={name}>
                    <code>{name}</code>
                    <p>{text}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}

          <section className="docs-section" id="example">
            <h2>Example: open Wi-Fi settings and tap a row</h2>
            <pre className="docs-code"><code>{`{
  "id": "acme.wifi-helper",
  "name": "Wi-Fi helper",
  "version": "1.0.0",
  "publisher": "acme",
  "main": "dist/extension.js",
  "engines": { "gratux": "^1.0.0", "gratux-pro": "^1.0.0" },
  "permissions": ["commands.register", "pro.intent", "pro.access"],
  "activationEvents": ["onCommand:wifi.open"],
  "contributes": { "commands": [{ "id": "wifi.open", "title": "Wi-Fi: Open settings" }] }
}`}</code></pre>
            <pre className="docs-code"><code>{`import { commands, pro, window } from "@gratux/sdk";

export function activate(context) {
  context.subscriptions.push(
    commands.registerCommand("wifi.open", async () => {
      if (!pro) return window.showInformationMessage("This needs Gratux Pro.");
      await pro.intent.settings("wifi");
      await pro.access.wait("text=Wi-Fi", 10);
      await pro.access.click("text=Wi-Fi@0");
    }),
  );
}`}</code></pre>
            <p>
              Declaring any <code>pro.*</code> permission lists the extension for Gratux Pro only. The user still has to
              allow each permission for it, once, with <code>pro perm ext allow</code> or in the consent dialog.
            </p>
          </section>
        </article>
      </div>

      <footer>
        Gratux Marketplace · <Link href="/docs">SDK guide</Link> · <Link href="/docs/pro">Gratux Pro</Link> ·{" "}
        <Link href="/docs/cli">Commands</Link>
      </footer>
    </main>
  );
}
