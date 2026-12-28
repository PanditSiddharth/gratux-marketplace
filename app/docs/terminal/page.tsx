export const metadata = {
  title: "Gratux terminal commands",
  description: "Gratux has a Termux compatible terminal: gtx for packages and gratux-* commands for Android features.",
  alternates: { canonical: "/docs/terminal" },
};

const GROUPS: [string, [string, string][]][] = [
  ["Packages", [
    ["gtx update", "Refresh the package list"],
    ["gtx upgrade", "Upgrade installed packages"],
    ["gtx install <name>", "Install packages"],
    ["gtx reinstall <name>", "Install again"],
    ["gtx uninstall <name>", "Remove packages"],
    ["gtx search <text>", "Search packages"],
    ["gtx show <name>", "Package details"],
    ["gtx list-installed", "Packages you installed"],
    ["gtx list-all", "All available packages"],
    ["gtx files <name>", "Files of an installed package"],
    ["gtx install-deb <file>", "Install a local .deb file"],
    ["gtx clean", "Delete downloaded package files"],
  ]],
  ["Storage, files and sharing", [
    ["gratux-setup-storage", "Link shared storage into ~/storage"],
    ["gratux-storage-get <file>", "Pick a file and save a copy"],
    ["gratux-share [-a send|view|edit] <file>", "Share or open a file; text works too"],
    ["gratux-open <file or url>", "Open a file or link"],
    ["gratux-open-url <url>", "Open a link"],
    ["gratux-download [-t title] [-p path] <url>", "Download a file"],
    ["gratux-media-scan [-r] <file>", "Make new media visible to other apps"],
  ]],
  ["Folders you pick (SAF)", [
    ["gratux-saf-managedir", "Choose a folder and get its URI"],
    ["gratux-saf-dirs", "List chosen folders"],
    ["gratux-saf-ls <folder-uri>", "List a folder"],
    ["gratux-saf-stat <uri>", "File details"],
    ["gratux-saf-read <uri>", "Print a file"],
    ["gratux-saf-write <uri>", "Write input into a file"],
    ["gratux-saf-create <folder-uri> <name>", "Create a file"],
    ["gratux-saf-mkdir <folder-uri> <name>", "Create a folder"],
    ["gratux-saf-rm <uri>", "Delete"],
  ]],
  ["Clipboard, dialogs and notifications", [
    ["gratux-clipboard-get", "Print the clipboard"],
    ["gratux-clipboard-set <text>", "Copy text"],
    ["gratux-dialog <type> [-t title]", "Ask for input: confirm, checkbox, counter, date, radio, sheet, spinner, speech, text, time"],
    ["gratux-toast [-s] <text>", "Show a short message"],
    ["gratux-notification --title <t> --content <c>", "Post a notification; buttons and actions work too"],
    ["gratux-notification-remove <id>", "Remove a notification"],
    ["gratux-notification-channel <id> <name>", "Create a channel (-d <id> deletes it)"],
  ]],
  ["Audio and speech", [
    ["gratux-tts-speak <text>", "Speak text"],
    ["gratux-tts-engines", "List speech engines"],
    ["gratux-speech-to-text", "Turn speech into text"],
    ["gratux-microphone-record -f <file> -l <seconds>", "Record audio (-i status, -q stop)"],
    ["gratux-media-player play <file> | pause | stop | info", "Play audio"],
    ["gratux-volume [stream value]", "Read or set volume"],
    ["gratux-audio-info", "Audio details"],
  ]],
  ["Device", [
    ["gratux-battery-status", "Battery details"],
    ["gratux-camera-info", "Camera details"],
    ["gratux-wifi-connectioninfo", "Wi-Fi details (Android may hide the network name)"],
    ["gratux-vibrate [-d ms]", "Vibrate"],
    ["gratux-torch on|off", "Flashlight"],
    ["gratux-usb -l", "List USB devices (-r asks access, -e runs a command)"],
  ]],
  ["Background work and keys", [
    ["gratux-wake-lock / gratux-wake-unlock", "Keep the CPU awake, then release it"],
    ["gratux-job-scheduler --script <file> [--period-ms n]", "Run a script later or repeatedly"],
    ["gratux-job-scheduler -p | --cancel-all", "List or cancel jobs"],
    ["gratux-keystore list|generate|delete|sign|verify", "Keys held by Android Keystore"],
    ["gratux-reload-settings", "Accepted for script compatibility"],
  ]],
];

export default function TerminalDocs() {
  return (
    <main className="container page">
      <h1>Gratux terminal commands</h1>
      <p>Gratux has a Termux compatible terminal. Manage packages with <code>gtx</code> and use Android features with <code>gratux-</code> commands.</p>
      {GROUPS.map(([title, rows]) => (
        <section key={title}>
          <h2>{title}</h2>
          <div className="table-wrap">
            <table>
              <tbody>
                {rows.map(([cmd, what]) => <tr key={cmd}><td><code>{cmd}</code></td><td>{what}</td></tr>)}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </main>
  );
}
