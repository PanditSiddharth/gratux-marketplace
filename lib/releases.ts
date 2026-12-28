// Gratux (Play Store edition) release history. Newest first.
// New release: add one object at the TOP. The /updates page, search metadata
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
