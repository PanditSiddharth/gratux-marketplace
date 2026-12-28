// Gratux (Play Store edition) release history. Newest first.
// New release: save it in Admin > Gratux > Play Store update (no code change). Or add one object at the TOP. The /updates page, search metadata
// and sitemap date all follow from it. Add it only after it is live on Google Play.
export const PLAY_URL = "https://play.google.com/store/apps/details?id=com.gratux";

export type Release = {
  version: string;
  versionCode: number;
  date: string; // YYYY-MM-DD, the "Updated on" date on Google Play
  features: string[];
  fixes?: string[];
};

export const RELEASES: Release[] = [
  {
    version: "1.4.0",
    versionCode: 16,
    date: "2026-12-28",
    features: [
      "Built-in MCP server: connect other AI apps to your project, with approval for changes",
      "Dark and light themes, and custom themes",
      "Syntax highlighting for 100+ languages",
      "Password-encrypted backup and restore, also while setting up a new install",
      "Extensions can add their own MCP tools (Gratux SDK 2.2)",
    ],
    fixes: ["Extensions made for SDK ^1.0.0 keep working on newer SDK 2 versions"],
  },
  {
    version: "1.3.0",
    versionCode: 15,
    date: "2026-12-28",
    features: [
      "Smarter AI agent: runs commands in your terminal, searches the web, reads photos and keeps chat history",
      "Save multiple AI keys and switch between them automatically",
      "Connect to FTP and FTPS servers and manage files",
      "Search in files and manage Git branches",
      "Markdown preview, live reload and auto save",
      "20+ new Android terminal commands: dialogs, downloads, USB, microphone and more",
    ],
    fixes: ["Fixes and reliability improvements"],
  },
];
