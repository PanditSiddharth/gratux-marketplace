import type { Screenshot } from "@/components/ScreenshotGallery";

export type AppExtras = {
  features: { title: string; text: string }[];
  screenshots: Screenshot[];
};

const DIR = "/screenshots/gratux-pro";

/** Phone screenshots are 540px wide; heights are from the resized files. */
const shot = (file: string, alt: string, height = 1100): Screenshot => ({
  src: `${DIR}/${file}.webp`,
  alt,
  width: 540,
  height,
});

/** Extra store-listing content (screenshots + feature list), keyed by app id. */
export const APP_EXTRAS: Record<string, AppExtras> = {
  "gratux-pro": {
    features: [
      { title: "Linux on your mobile", text: "A real Linux environment with bash, Node.js, Python, Git and compilers, right inside the app." },
      { title: "Terminal and editor", text: "A code editor and a multi-tab terminal side by side, with an extra key row for ESC, TAB, CTRL and arrows." },
      { title: "Native code with the Kotlin engine", text: "Run Kotlin scripts that talk to Android APIs directly and control your whole phone yourself." },
      { title: "Open anything in full mode", text: "Take the editor, terminal or preview to full screen whenever you need the space." },
      { title: "All the permissions a dev setup needs", text: "Grant or deny camera, storage, notifications, usage access and more from one place." },
      { title: "LSP support through extensions", text: "Install language servers as extensions for completions, errors and quick fixes in the editor." },
      { title: "Full IDE over SSH", text: "Connect to a server and edit its files and run its terminal from your phone." },
      { title: "Pro Gratux commands", text: "Pro-level commands for apps, permissions, SMS, calls, contacts, notifications and device info." },
      { title: "Gratux AI: Chat and Agent", text: "Ask questions in Chat, or let the Agent read and edit files and run commands, asking you first." },
    ],
    screenshots: [
      shot("01-linux-install", "Install the Linux environment"),
      shot("02-editor-terminal", "Editor and terminal together"),
      shot("03-kotlin-engine", "Run native Kotlin code", 733),
      shot("04-permissions-packages", "Grant permissions and install packages"),
      shot("05-app-control", "List and control installed apps"),
      shot("06-editor-lsp", "Editor with language server errors"),
      shot("07-ssh", "Connect to a server over SSH"),
      shot("08-gratux-commands", "Gratux Pro commands"),
      shot("09-gratux-ai", "Gratux AI Chat and Agent"),
    ],
  },
};
