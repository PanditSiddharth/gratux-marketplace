import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Gratux commands",
  description:
    "Every terminal command: the gratux IDE commands and the pro commands of Gratux Pro, with the Android permission names.",
};

type Group = { id: string; title: string; note?: string; commands: [string, string][] };

/** `gratux ...`: the IDE commands. They work in Gratux and in Gratux Pro. Anchors are prefixed with "gratux-". */
const gratuxGroups: Group[] = [
  {
    id: "files",
    title: "Files and editor",
    commands: [
      ["code .", "Open the current folder as the workspace."],
      ["code <folder>", "Open a folder as the workspace. `gratux open` does the same."],
      ["code <file> [more files]", "Open files in the editor. Missing files are created."],
      ["code app.js:12:5", "Open a file at line 12, column 5."],
      ["echo hi | code -", "Open piped text as a temporary file."],
      ["gratux goto <line[:col]>", "Jump to a line in the current file."],
      ["gratux save", "Save the current file."],
      ["gratux undo", "Undo in the editor."],
      ["gratux redo", "Redo in the editor."],
      ["gratux run", "Run the current file. An HTML file opens in the preview."],
      ["gratux hover", "Show information about the symbol at the cursor."],
      ["gratux definition", "Go to the definition of the symbol at the cursor."],
      ["gratux file ls [dir]", "List a folder."],
      ["gratux file delete <path>", "Delete a file or folder."],
    ],
  },
  {
    id: "preview",
    title: "Preview browser",
    commands: [
      ["gratux preview", "Open the preview and detect a running dev server."],
      ["gratux preview 3000", "Open a local port."],
      ["gratux preview <url>", "Open any address, for example http://localhost:5173."],
      ["gratux preview index.html", "Open a file of the workspace."],
      ["gratux preview toggle", "Open the preview, or close it when it is open."],
      ["gratux preview close", "Close the preview."],
      ["gratux preview reload", "Reload the page."],
      ["gratux preview fullscreen", "Switch full screen on or off."],
      ["gratux preview devtools [on|off]", "Show or hide the developer tools."],
      ["gratux preview device mobile|tablet|desktop", "Choose the emulated screen size."],
      ["gratux preview rotate [portrait|landscape]", "Rotate the emulated device."],
    ],
  },
  {
    id: "panels",
    title: "IDE panels",
    commands: [
      ["gratux explorer [open|close]", "File explorer."],
      ["gratux terminal [open|close|toggle|new]", "Terminal panel, or a new terminal."],
      ["gratux terminal run <command>", "Run a command in the terminal panel."],
      ["gratux extensions", "Extension manager."],
      ["gratux packages", "Package manager."],
      ["gratux git", "Source control."],
      ["gratux palette", "Command palette."],
      ["gratux lsp", "Language servers."],
      ["gratux header [show|hide]", "Top toolbar."],
      ["gratux chat <message>", "Ask the AI chat a question."],
      ["gratux chat open|close|clear", "Open, close or empty the AI chat."],
      ["gratux status", "Print what the IDE currently shows."],
      ["gratux notify <text>", "Show a message in the IDE."],
      ["gratux doctor", "Check and repair the Linux environment."],
      ["gratux permission storage", "Ask for all-files access."],
    ],
  },
];

/** `pro ...`: Gratux Pro only. */
const proGroups: Group[] = [
  {
    id: "perm",
    title: "Android permissions",
    note: "Android always asks you in a dialog or a settings page. Keep Gratux Pro open on screen while it does. `pro perm list` shows granted, not-granted or n/a (not on this Android version) next to your allow or deny policy. Names are in the table at the end of this page.",
    commands: [
      ["pro perm list", "All permissions with their state and policy."],
      ["pro perm status <name>", "State of one permission."],
      ["pro perm allow <name...|all>", "Allow it for Pro and ask Android to grant it."],
      ["pro perm deny <name...|all>", "Block it for extensions and Pro commands."],
      ["pro perm request <name...>", "Only ask Android. Your allow or deny choice stays."],
      ["pro perm reset <name...|all>", "Remove your allow or deny choice."],
      ["pro perm settings", "Open the Android settings page of Gratux Pro."],
      ["pro perm ext list <ext-id>", "What you decided for one extension."],
      ["pro perm ext allow <ext-id> <pro.perm>", "Let an extension use a pro.* permission. `deny` and `reset` work the same way."],
    ],
  },
  {
    id: "apps",
    title: "Apps",
    commands: [
      ["pro app list [--all]", "Installed apps. --all includes system apps."],
      ["pro app install <file.apk>", "Install an APK, for example one you just built. Android asks you to confirm."],
      ["pro app uninstall <package>", "Open the uninstall dialog."],
      ["pro app launch <package>", "Start an app."],
      ["pro app info <package>", "Version and last update of an app."],
    ],
  },
  {
    id: "data",
    title: "Messages, calls, contacts, calendar and media",
    note: "Each needs its permission first, for example `pro perm allow sms.read`.",
    commands: [
      ["pro sms list [n]", "Latest text messages (20 if you give no number)."],
      ["pro sms send <number> <text>", "Send a text message. Your operator may charge for it."],
      ["pro sms events [n]", "Messages that arrived since the app started. Memory only (needs sms.receive)."],
      ["pro calls list [n]", "Latest entries of the call log."],
      ["pro calls dial <number>", "Start a phone call."],
      ["pro contacts [list [n]]", "Contact names and numbers."],
      ["pro contacts search <text>", "Find contacts by name."],
      ["pro contacts add <name> <number>", "Add a contact."],
      ["pro contacts delete <name>", "Delete every contact with that name."],
      ["pro calendar list", "Calendars on the device."],
      ["pro calendar events [days]", "Upcoming events."],
      ["pro calendar add <title> \"<yyyy-MM-dd HH:mm>\" [minutes] [calendarId]", "Add an event."],
      ["pro calendar delete <eventId>", "Delete an event."],
      ["pro media list [images|videos|audio] [n]", "Media in shared storage."],
      ["pro media export <id> <kind> <file>", "Copy one item out."],
      ["pro media save <file> [kind]", "Save a file into Pictures, Movies or Music."],
      ["pro nfc status | settings", "NFC state, or open its settings."],
      ["pro companion list | associate | remove <id>", "Companion devices."],
      ["pro role list | request <role>", "Android roles of Gratux Pro."],
    ],
  },
  {
    id: "notifications",
    title: "Notifications",
    note: "Needs notification access: `pro perm allow notifications.listen`. <#> is the number from `list`.",
    commands: [
      ["pro notifications list [n]", "Current notifications."],
      ["pro notifications events [n]", "Recently posted and removed notifications."],
      ["pro notifications show <#|key>", "Details and actions of one notification."],
      ["pro notifications reply <#|key> <text>", "Inline reply."],
      ["pro notifications click <#|key> <action#>", "Fire an action."],
      ["pro notifications dismiss <#|key|all>", "Dismiss one or all."],
    ],
  },
  {
    id: "access",
    title: "Screen control (accessibility)",
    note: "Enable once: `pro perm allow accessibility` (on a sideloaded Android 13+ app also App info, the three-dot menu, Allow restricted settings). A selector `sel` is #n, id=x, desc=x, class=x, text=x or plain text; add @N for the N-th match. Android blocks secure screens.",
    commands: [
      ["pro access status | settings", "State of the service; open its settings page."],
      ["pro access app | tree | treejson | text | windows", "Read the screen."],
      ["pro access find <sel> | exists <sel>", "Matching nodes; true or false."],
      ["pro access click <sel>", "Click an element."],
      ["pro access type <sel|focus> <text>", "Set the text of a field."],
      ["pro access clear | focus | selectall | copy | cut | paste <sel>", "Text field actions."],
      ["pro access tap <x> <y> | doubletap <x> <y>", "Tap by coordinates."],
      ["pro access longpress <sel> | <x> <y> [ms]", "Long-press an element or a point."],
      ["pro access swipe <x1> <y1> <x2> <y2> [ms]", "Swipe."],
      ["pro access drag <x1> <y1> <x2> <y2> [ms]", "Press, hold, then drag."],
      ["pro access pinch in|out [cx cy] [span]", "Pinch gesture."],
      ["pro access scroll up|down | scrollto <sel> [up|down]", "Scroll once, or until an element appears."],
      ["pro access wait <sel> [secs] | waitgone <sel> [secs]", "Wait for an element to appear or disappear."],
      ["pro access waitapp <pkg> [secs]", "Wait for an app to be in the foreground."],
      ["pro access waitevent [window|click|text|toast] [secs]", "Wait for the next event."],
      ["pro access events [n|clear]", "Last events (up to 300, memory only)."],
      ["pro access back | home | recents | notifications | quicksettings | lock | power", "System actions."],
      ["pro access split | systemshot", "Toggle split screen; system screenshot."],
      ["pro access screenshot [file.png]", "Screenshot through the service. Default folder: ~/captures."],
    ],
  },
  {
    id: "intent",
    title: "Links, settings pages and intents",
    note: "Phone calls are refused here: use `pro calls dial`. Opening a screen never presses anything in it; combine with `pro access`. Android 10+ may block screens opened from the background: allow `overlay` or keep the app open.",
    commands: [
      ["pro intent view <uri>", "Open a link, deep link or content:// URI."],
      ["pro intent send <text> [--pkg p]", "Share text."],
      ["pro intent sendto <uri>", "mailto: or smsto:. Nothing is sent; the app shows its compose screen."],
      ["pro intent start <action> [opts]", "Start an activity. action is VIEW, SEND, DIAL, EDIT, PICK, SEARCH ... or a full name."],
      ["pro intent broadcast <action> [opts]", "Send a broadcast."],
      ["pro intent resolve <action> [opts]", "List the apps that can handle it."],
      ["pro intent settings [name] [package]", "Open a settings page. Without a name, the list of pages is printed."],
      ["opts", "--data uri, --type mime, --pkg p, --cls c, --category c, --flag name, --extra k=v, --extra-int k=n, --extra-bool k=true, --extra-long k=n."],
    ],
  },
  {
    id: "priv",
    title: "Privileged shell (Shizuku)",
    note: "Runs with the shell user's rights (uid 2000). Needs Shizuku running (Wireless debugging works, no PC needed) and rish_shizuku.dex in the Gratux Pro home. `pro priv setup` prints the steps. This is almost full control of the phone.",
    commands: [
      ["pro priv setup [rish_shizuku.dex]", "Print the setup steps, or install the dex you give."],
      ["pro priv status", "shell ready when Shizuku is running and allows Gratux Pro."],
      ["pro priv sh <command>", "Run one command (30 s limit)."],
      ["pro priv allowall", "Grant every Pro permission and special access to the app in one go."],
      ["pro priv selfgrant", "Grant WRITE_SECURE_SETTINGS, READ_LOGS and DUMP."],
      ["pro priv enableaccess", "Turn on the Accessibility Service without opening Settings."],
      ["pro priv grant|revoke <permission> [pkg]", "Grant or revoke a permission without a dialog."],
      ["pro priv appops <pkg> <op> <allow|deny|ignore|default>", "Set an app op."],
      ["pro priv toggle wifi|data|bluetooth|nfc|airplane|location|rotate|stayawake on|off", "System switches."],
      ["pro priv input tap x y | swipe x1 y1 x2 y2 [ms] | longpress x y | text <t> | key <KEYCODE>", "System-wide input."],
      ["pro priv screencap [file.png]", "Real screen capture. Default folder: ~/captures."],
      ["pro priv logcat [n] | dumpsys <service>", "Logs (1 to 1000 lines) and system dumps."],
      ["pro priv install <apk in /sdcard>", "Silent install. The shell user reads only shared storage or /data/local/tmp."],
      ["pro priv uninstall|forcestop|clear|disable|enable <pkg>", "App management. clear deletes the app's data."],
    ],
  },
  {
    id: "capture",
    title: "Camera, microphone and screen capture",
    note: "Every capture shows an ongoing notification. Screen capture asks for the system consent each time. Files default to ~/captures.",
    commands: [
      ["pro camera list", "Cameras."],
      ["pro camera photo [file] [front]", "Take a photo."],
      ["pro mic record <secs> [file]", "Record audio."],
      ["pro screen shot [file]", "Screenshot."],
      ["pro screen record <secs> [file]", "Record the screen."],
      ["pro fgs start datasync|location|connected", "Visible foreground service that keeps Pro running."],
      ["pro fgs stop | status", "Stop it or check it."],
    ],
  },
  {
    id: "security",
    title: "Lock, firewall, biometrics and wake lock",
    commands: [
      ["pro admin status|enable|disable", "Device admin (lock screen only). It cannot wipe data."],
      ["pro admin lock", "Lock the screen."],
      ["pro vpn block [package...]", "Block network access with a local VPN. Without a package it blocks every app. The consent dialog is mandatory. Undo: pro vpn stop."],
      ["pro vpn stop | status", "Stop the firewall; show its state."],
      ["pro biometric status | auth [reason]", "Ask for fingerprint, face or screen lock."],
      ["pro wakelock acquire [secs] | release | status", "Keep the CPU awake."],
    ],
  },
  {
    id: "files",
    title: "Pickers, sharing and USB",
    note: "saf: you choose the file or folder in the system picker, and the app gets only what you pick.",
    commands: [
      ["pro saf pick [mime] | pick-dir | create <name> [mime]", "Open the picker; prints a uri."],
      ["pro saf grants | release <uri>", "Granted uris; give one up."],
      ["pro saf ls <folder-uri>", "List a picked folder."],
      ["pro saf read <uri> <file>", "Copy a picked document to a file."],
      ["pro saf write <file> <uri>", "Overwrite a picked document."],
      ["pro saf put <file> <dir-uri> [name]", "Create a file in a picked folder."],
      ["pro share <file> [mime]", "Android share sheet."],
      ["pro open <file> [mime]", "Open a file in another app."],
      ["pro usb list | accessories | info <name> | request <name>", "USB devices."],
    ],
  },
  {
    id: "system",
    title: "System",
    commands: [
      ["pro usage [n] | usage foreground", "Screen time per app; the foreground app. Needs usage.access."],
      ["pro clipboard get | set <text>", "Clipboard."],
      ["pro vibrate [ms]", "Vibrate."],
      ["pro torch on|off", "Flashlight."],
      ["pro location [now]", "Last location, or a fresh fix."],
      ["pro battery", "Level, charging, temperature, voltage."],
      ["pro wifi [list] | scan | suggest <ssid> [pass] | forget", "Wi-Fi info and control."],
      ["pro bluetooth [scan [secs] | connect <addr> | advertise start|stop]", "Bluetooth info and LE tools."],
      ["pro sensors [read <n>]", "List sensors, or read one."],
      ["pro volume get [stream] | set <0-100> [stream]", "stream: music, ring, alarm, notification or call."],
      ["pro brightness [0-255]", "Needs write.settings."],
      ["pro dnd off|on|priority|alarms", "Do Not Disturb. Needs dnd."],
      ["pro device", "Edition, package, Android version, device and CPU."],
    ],
  },
  {
    id: "engine",
    title: "Kotlin engine",
    note: "Run `gratux-engine-setup` once. Every new script shows its source and asks for your approval.",
    commands: [
      ["pro engine status", "Toolchain, cache, trusted scripts and modules."],
      ["pro engine run <file.kt> [args]", "Compile (cached) and run a Kotlin script."],
      ["pro engine eval '<code>'", "Run a short piece of Kotlin."],
      ["pro engine compile <file.kt>", "Compile only. Nothing runs."],
      ["pro engine example", "Copy examples to ~/engine-examples."],
      ["pro engine trust list", "Scripts you chose Always allow for."],
      ["pro engine trust revoke <sha|all>", "Take that approval back."],
      ["pro engine modules list", "Installed engine modules."],
      ["pro engine modules install <folder>", "Install a folder with module.json and main.kt."],
      ["pro engine modules run <name>", "Run a module now."],
      ["pro engine modules enable <name>", "Start it on every app launch. `disable` stops that."],
      ["pro engine modules remove <name>", "Delete a module."],
      ["pro engine clean", "Delete compiled scripts and the API jar."],
      ["gratux-engine-setup", "One time: install the JDK, Kotlin compiler and a dexer."],
    ],
  },
  {
    id: "other",
    title: "Help",
    commands: [
      ["pro help [group]", "Short list, or help for perm, notifications, access, engine, system, data, capture, security or files."],
      ["pro banner", "Print the Pro banner."],
    ],
  },
];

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

function GroupList({ groups, prefix = "" }: { groups: Group[]; prefix?: string }) {
  return (
    <>
      {groups.map((g) => (
        <section className="docs-section" id={prefix + g.id} key={g.id}>
          <h2>{g.title}</h2>
          {g.note && <p>{g.note}</p>}
          <div className="docs-api-list">
            {g.commands.map(([command, text]) => (
              <div className="docs-api-item" key={command}>
                <code>{command}</code>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

export default function CliDocs() {
  return (
    <main className="container page docs-page">
      <section className="docs-hero">
        <p className="docs-eyebrow">COMMANDS</p>
        <h1>Commands</h1>
        <p>
          Two command lines live in the Gratux terminal. <code>gratux</code> controls the IDE and works in Gratux and in
          Gratux Pro. <code>pro</code> is a separate command that exists only in <Link href="/docs/pro">Gratux Pro</Link>:
          Android permissions, apps, messages, screen control, intents, the privileged shell and the Kotlin engine. The
          normal <code>gratux</code> command is never changed by Pro.
        </p>
      </section>

      <nav className="docs-toc" aria-label="Command groups">
        <a href="#gratux-cli">gratux</a>
        {gratuxGroups.map((g) => (
          <a key={g.id} href={`#gratux-${g.id}`}>{g.title}</a>
        ))}
        <a href="#pro-cli">pro</a>
        {proGroups.map((g) => (
          <a key={g.id} href={`#${g.id}`}>{g.title}</a>
        ))}
        <a href="#names">Permission names</a>
      </nav>

      <div className="docs-layout">
        <aside className="docs-sidebar" aria-label="On this page">
          <strong>gratux (IDE)</strong>
          {gratuxGroups.map((g) => (
            <a key={g.id} href={`#gratux-${g.id}`}>{g.title}</a>
          ))}
          <strong>pro (Gratux Pro)</strong>
          {proGroups.map((g) => (
            <a key={g.id} href={`#${g.id}`}>{g.title}</a>
          ))}
          <strong>Reference</strong>
          <a href="#names">Permission names</a>
          <a href="#scripting">Scripting</a>
        </aside>

        <article className="docs-content">
          <section className="docs-section" id="gratux-cli">
            <h2>gratux: the IDE</h2>
            <p>
              In the app, <code>gratux help</code> prints the short list. These commands also work in the Play edition.
            </p>
          </section>
          <GroupList groups={gratuxGroups} prefix="gratux-" />

          <section className="docs-section" id="pro-cli">
            <h2>pro: Gratux Pro</h2>
            <p>
              <code>pro help</code> prints the short list and <code>pro help &lt;group&gt;</code> a group. Relative file
              names are resolved from the folder you typed the command in.
            </p>
          </section>
          <GroupList groups={proGroups} />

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

      <footer>
        Gratux Marketplace · <Link href="/docs/pro">Gratux Pro</Link> · <Link href="/docs/pro/api">Pro API</Link> ·{" "}
        <Link href="/docs">SDK guide</Link>
      </footer>
    </main>
  );
}
