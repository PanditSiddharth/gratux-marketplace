import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Gratux handles data in the Android app and on the gratux.studic.in website.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS: [string, string[]][] = [
  ["Data Gratux does not collect", [
    "No account, name, e-mail address or phone number is needed to use the app.",
    "The app has no analytics or crash-reporting SDK.",
    "Gratux does not store your source code, terminal output or files on its servers. They pass through our server only if you turn on MCP access (below).",
  ]],
  ["Data stored on your device", [
    "The Linux userland, packages installed with gtx, workspace files and terminal state.",
    "Settings, AI provider keys, AI chat history, extension settings and permissions.",
    "Saved SSH and FTP servers. Passwords are saved only if you choose to, encrypted with the Android Keystore.",
    "Copies of FTP server files that you open in the editor.",
    "Android backup and device transfer are turned off for this data. Uninstalling Gratux deletes it.",
  ]],
  ["Files and permissions", [
    "All files access lets the editor, terminal and Git work in folders on shared storage. A file is read when you open it or a command you run reads it.",
    "Folders and files you pick with the gratux-saf or gratux-storage-get commands are used only for those commands.",
    "Terminal commands can post notifications. Gratux does not read other apps' notifications.",
    "The microphone is used only when you run a command that records or listens, such as termux-microphone-record or termux-speech-to-text. Speech recognition is done by the speech service on your device, which follows its own privacy policy.",
  ]],
  ["Network use", [
    "Package downloads from the configured Termux repositories and the checksum-verified bootstrap download from GitHub.",
    "An update check at gratux.studic.in, which sends the installed version code.",
    "Extension catalogue and downloads, language server components, and any command you run.",
    "FTP connections go directly to the server you enter. Plain FTP is not encrypted.",
    "These services receive your IP address and follow their own privacy policies.",
  ]],
  ["AI features", [
    "AI is optional. Requests go directly from your device to the provider you set up.",
    "A request can contain your messages and attached images, the file open in the editor (you can turn this off in AI settings), recent terminal output, the folder, tab and preview state of the IDE, file names, files the agent reads and command output.",
    "The agent's web search sends the search words to Tavily (tavily.com). Opening a web page loads it on your device; if that gives no text, the address is sent to Tavily to read the page.",
    "Gratux does not proxy or store that traffic on its servers.",
    "Chat history is kept on your device. The trash button in the AI panel deletes it.",
  ]],
  ["MCP access (connecting other AI apps)", [
    "MCP access is off until you turn it on and agree in the app. You can turn it off at any time.",
    "While it is on, an AI app or person with your MCP key can read files the app can reach in your workspace, the open file, recent terminal output, the IDE state and command results. It can also call tools added by extensions you gave the MCP tools permission. Changing files and running commands asks you first unless you turn on auto-approve for MCP.",
    "The requests and answers pass through our relay at gratux.studic.in. The relay holds them in memory only while delivering them and does not write them to a database. It is encrypted with HTTPS to and from our server, but it is not end-to-end encrypted.",
    "Our server and its network provider receive your IP address. The relay keeps it in memory for up to one hour to limit abuse, and server access logs may record it together with the requested address. If you use the address that contains your key, the key is part of that address.",
    "What you connect receives this data and follows its own privacy policy. Choose only AI apps you trust, and make a new key to cut off access.",
    "The MCP address and key are stored on your device, and in your password-encrypted Gratux backup if you include them.",
  ]],
  ["Extensions", [
    "Extensions are third-party programs. Each one declares its permissions and Gratux asks you before granting them.",
  ]],
  ["Website", [
    "The website uses no analytics or advertising. Download counts are totals.",
    "Extension submissions store the name, contact details and notes you enter. The IP address is stored only as a salted hash for rate limiting.",
  ]],
  ["Children", ["Gratux is a developer tool for users aged 13 and older."]],
  ["Deletion, changes and contact", [
    "Delete data in the app or uninstall it. Project folders on shared storage stay with you.",
    "Material changes are published here with a new app release.",
    "For questions or to delete a submission, write to mynmss3@gmail.com.",
  ]],
];

export default function PrivacyPage() {
  return (
    <main className="container page">
      <article className="panel" style={{ maxWidth: 840 }}>
        <h1>Gratux Privacy Policy</h1>
        <p className="hint">Last updated: 28 December 2026</p>
        {SECTIONS.map(([title, items]) => (
          <section key={title}>
            <h2>{title}</h2>
            <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul>
          </section>
        ))}
      </article>
    </main>
  );
}
