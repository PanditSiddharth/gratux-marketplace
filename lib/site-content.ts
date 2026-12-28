// Website copy. Facts come from the app source (gratux/app). Update when the app changes.
export const SITE = "https://gratux.studic.in";
export const SUMMARY =
  "Gratux is a mobile IDE for Android that combines a code editor, Linux terminal, package manager, web preview with developer tools, Git, language servers, SSH remote folders, AI assistant, a built-in MCP server, themes, encrypted backups and extensions in one app.";

export type Feature = { slug: string; title: string; summary: string; points: string[] };

export const FEATURES: Feature[] = [
  { slug: "code-editor", title: "Code editor", summary: "A CodeMirror-based editor made for phones and tablets.", points: ["Editor tabs, file explorer and command palette", "Auto save, which you can turn off", "Search for text across the files of a folder", "Adjustable font size and a movable quick bar", "Dark and light themes, plus your own custom themes", "Snippets through extensions", "Keyboard shortcuts such as Ctrl+S for hardware keyboards", "Opens source and text files shared from other Android apps"] },
  { slug: "terminal", title: "Linux terminal", summary: "A real terminal with a Linux userland, no root needed.", points: ["bash and core tools from the Termux Play Store bootstrap, checksum verified", "Terminals and dev servers keep running in the background", "code, open and gratux commands control the IDE", "Clipboard, toast, share and other termux-* helper commands"] },
  { slug: "packages", title: "Packages and languages", summary: "Install tools with gtx and run code with one button.", points: ["gtx package manager, with pkg, apt and apt-get compatibility", "Run JavaScript, TypeScript, Python, C, C++, Java, Kotlin, Go, Rust, PHP, Ruby, Perl, Lua and shell files", "npm and npx shebangs are fixed for Android automatically", "gratux-doctor checks and repairs the environment"] },
  { slug: "web-preview", title: "Web preview and DevTools", summary: "See your web app next to your code.", points: ["Open localhost dev servers, HTML files or Markdown files", "HTML files reload in the preview when they are saved", "Built-in developer tools with a JavaScript console", "Mobile, tablet and desktop sizes with rotation", "Full screen and reload from the terminal"] },
  { slug: "git", title: "Git source control", summary: "Version control inside the IDE.", points: ["Clone, stage, commit, push, pull and fetch from the source control panel", "Switch, create, merge and delete branches", "Git in the terminal", "Works with the folder you have open"] },
  { slug: "language-servers", title: "Language servers", summary: "Completion and error checking per language.", points: ["Manage language servers from one screen", "Completion, hover, go to definition and diagnostics", "C, C++, CSS, Go, HTML, JavaScript, JSON, Lua, Python, Rust, shell and YAML", "Set up servers for remote SSH folders too"] },
  { slug: "ai-assistant", title: "AI assistant", summary: "Chat, coding agent and inline autocomplete with the provider you choose.", points: ["Anthropic, OpenAI, Gemini, xAI, DeepSeek, Mistral, Groq, Cerebras, OpenRouter, Together, Fireworks, Perplexity", "Agent mode can open the preview, terminal and tabs, save SSH and FTP servers and install extensions", "Agent mode can search the web and read pages", "Chat history stays on your device and you can delete it", "Answers are shown with tables, headings and lists", "Attach photos and screenshots in chat", "Up to three API keys per provider, switched automatically when one is refused or out of quota", "FreeLLMAPI server support", "Commands run in the visible terminal and the agent waits for them", "Local or LAN models with Ollama and LM Studio", "Any OpenAI-compatible server", "One tap: explain, fix bugs, write tests, refactor, document", "Bring your own API key where the provider needs one"] },
  { slug: "ssh-remote", title: "SSH remote development", summary: "Open a folder on your server and work on it from your phone.", points: ["Connect with a password or the app key", "Remote terminal and command runner", "Port preview for dev servers on the server", "SFTP file sync and server language server setup", "Separate FTP and FTPS client: upload, download, rename, delete and edit server files"] },
  { slug: "mcp-server", title: "Built-in MCP server", summary: "Let other AI apps work on the project on your phone.", points: ["Turn it on in AI settings, Connect other AIs (MCP)", "Permanent address and key that you can replace at any time", "Tools for files, terminal commands, IDE control, web search and the live IDE state", "Changes and commands ask Allow or Deny unless you turn on auto-approve", "The phone must be online with Gratux open"] },
  { slug: "themes", title: "Themes", summary: "Switch between dark and light themes, or make your own.", points: ["Midnight Blue, Forest, Plum and AMOLED Black dark themes", "Paper Light, GitHub Light and Catppuccin Latte light themes", "Create and delete custom themes", "Dracula, Nord, Monokai, Tokyo Night, Gruvbox, Solarized Light and more in Extensions", "Provided by the Gratux Themes extension"] },
  { slug: "backup-restore", title: "Backup and restore", summary: "Keep a password-encrypted copy of your setup.", points: ["Choose settings, AI keys, SSH and FTP servers, home folder, projects, extensions, chats or MCP access", "Small package list, or the full Linux environment", "Saved in the gratux-backup folder, which survives an uninstall", "Restore from the menu or while setting up a new install", "A forgotten password cannot be recovered"] },
  { slug: "extensions", title: "Extensions", summary: "Add themes, snippets and tools from the Gratux marketplace.", points: ["Install and update inside the app", "Packages are checksum verified before extraction", "Build your own with the Gratux SDK", "Extensions can add their own tools for AI apps connected over MCP"] },
];

export type Comparison = { slug: string; other: string; verdict: string; rows: [string, string, string][]; pickGratux: string; pickOther: string; sources: string[] };

export const COMPARED_ON = "December 2026";

export const COMPARISONS: Comparison[] = [
  {
    slug: "gratux-vs-termux",
    other: "Termux",
    verdict: "Termux is a terminal with a large package collection. Gratux is a full IDE with a terminal inside it.",
    rows: [
      ["Main purpose", "Mobile IDE", "Terminal emulator and Linux environment"],
      ["Code editor", "Graphical editor with tabs and auto save", "Terminal editors such as nano and vim"],
      ["Web preview with DevTools", "Built in", "Use a separate browser"],
      ["AI assistant and agent", "Built in", "Install command line tools yourself"],
      ["Packages", "gtx", "pkg / apt"],
      ["Android version", "11 and newer", "7 and newer (F-Droid build)"],
      ["MCP server for other AI apps", "Built in", "Not listed in its README"],
      ["Themes", "Dark, light and custom", "Color schemes through the Termux:Styling add-on"],
      ["Backup and restore", "Built in, password encrypted", "From the terminal (termux-backup)"],
      ["Source code", "Proprietary", "Open source"],
    ],
    pickGratux: "Pick Gratux if you want editing, preview, Git and AI in one app without setting them up yourself.",
    pickOther: "Pick Termux if you only need a terminal, need Android 10 or older, want open source, or rely on Termux add-on apps.",
    sources: ["https://github.com/termux/termux-app", "https://f-droid.org/en/packages/com.termux/"],
  },
  {
    slug: "gratux-vs-acode",
    other: "Acode",
    verdict: "Both are Android code editors with a Linux terminal, Git, SSH, FTP and plugins. Gratux builds web DevTools and AI into the app. Acode is open source and supports older Android versions.",
    rows: [
      ["Code editor", "Yes", "Yes, 100+ languages highlighted"],
      ["Linux terminal", "Termux-based, gtx packages", "Alpine Linux via proot, apk packages"],
      ["AI", "Built-in chat, agent, autocomplete", "Through terminal and plugins"],
      ["HTML and Markdown preview", "Yes, with device sizes", "Yes"],
      ["JavaScript console", "Yes, inside full DevTools (network, elements, storage)", "Yes"],
      ["Git workflows", "Clone, commit, push, pull and branch management", "Clone, commit, push, pull and branch management"],
      ["SSH and SFTP", "SSH remote folders over SFTP", "SSH and SFTP"],
      ["FTP", "FTP and FTPS: files and folders, rename, delete", "Yes"],
      ["Android version", "11 and newer", "7 and newer"],
      ["MCP server for other AI apps", "Built in", "Not listed in its README"],
      ["Themes", "Dark, light and custom", "Dark, light, custom and plugin themes"],
      ["Backup and restore", "Password encrypted: settings, keys, files, packages", "Settings, key bindings and plugins"],
      ["Source code", "Proprietary", "Open source (MIT)"],
    ],
    pickGratux: "Pick Gratux if you want built-in AI, or DevTools with mobile, tablet and desktop preview sizes.",
    pickOther: "Pick Acode if you want an open source editor, its plugin collection, or have an older phone.",
    sources: ["https://github.com/Acode-Foundation/Acode", "https://docs.acode.app/user-guide/settings/themes"],
  },
  {
    slug: "gratux-vs-xed-editor",
    other: "Xed-Editor",
    verdict: "Both offer an editor, language servers, a terminal and extensions. Gratux adds built-in web DevTools, AI and SSH remote folders. Xed-Editor is open source.",
    rows: [
      ["Code editor", "Yes", "Yes, with syntax highlighting"],
      ["Language servers", "Yes", "Yes"],
      ["Terminal", "Yes", "Yes"],
      ["Extensions", "Yes", "Yes"],
      ["AI assistant", "Built in", "Not listed in its description"],
      ["Web preview with DevTools", "Built in", "Not listed in its description"],
      ["MCP server for other AI apps", "Built in", "Not listed in its README"],
      ["Themes", "Dark, light and custom", "Yes"],
      ["Source code", "Proprietary", "Open source (GPLv3)"],
    ],
    pickGratux: "Pick Gratux if you want web preview with DevTools, an AI agent and SSH remote folders in the same app.",
    pickOther: "Pick Xed-Editor if you want an open source editor with language server support and do not need those extras.",
    sources: ["https://github.com/Xed-Editor/Xed-Editor"],
  },
  {
    slug: "gratux-vs-squircle-ce",
    other: "Squircle CE",
    verdict: "Squircle CE is a fast, lightweight code editor. Gratux is a larger IDE that can also run your code.",
    rows: [
      ["Code editor", "Yes", "Yes, 30+ languages"],
      ["Git", "Yes", "Yes"],
      ["Remote files", "SSH remote folders, FTP and FTPS", "SFTP and FTP"],
      ["Linux terminal and packages", "Built in", "Not listed in its description"],
      ["AI assistant", "Built in", "Not listed in its description"],
      ["Android version", "11 and newer", "7 and newer"],
      ["MCP server for other AI apps", "Built in", "Not listed in its README"],
      ["Themes", "Dark, light and custom", "Yes, color schemes"],
      ["Source code", "Proprietary", "Open source (Apache-2.0)"],
    ],
    pickGratux: "Pick Gratux if you want to run and preview code on the phone, not only edit it.",
    pickOther: "Pick Squircle CE if you want a light editor, open source, or have an older phone.",
    sources: ["https://github.com/massivemadness/Squircle-CE", "https://f-droid.org/packages/com.blacksquircle.ui/"],
  },
  {
    slug: "gratux-vs-userland",
    other: "UserLAnd",
    verdict: "UserLAnd runs Linux distributions on Android. Gratux is an IDE built around a Linux terminal.",
    rows: [
      ["Main purpose", "Mobile IDE", "Run Linux distributions and applications"],
      ["Distributions", "Termux-based userland", "Ubuntu, Debian, Kali and others"],
      ["Graphical Linux desktop", "No", "Yes, through VNC"],
      ["Code editor", "Built in", "Install one inside the distribution"],
      ["Web preview with DevTools", "Built in", "Install a browser inside the distribution"],
      ["MCP server for other AI apps", "Built in", "Not listed in its README"],
      ["Themes", "Dark, light and custom", "Not listed in its README"],
      ["Source code", "Proprietary", "Open source"],
    ],
    pickGratux: "Pick Gratux if you want to write code in a touch-friendly IDE without setting up a distribution.",
    pickOther: "Pick UserLAnd if you want a specific Linux distribution or a graphical Linux desktop.",
    sources: ["https://github.com/CypherpunkArmory/UserLAnd"],
  },
  {
    slug: "gratux-vs-code-on-the-go",
    other: "Code on the Go",
    verdict: "Code on the Go is made for building Android apps on a phone. Gratux is a general IDE for web, scripting and server work.",
    rows: [
      ["Main purpose", "General mobile IDE", "Android app development"],
      ["Build Android apps (APK)", "No built-in Android build tools", "Yes"],
      ["Works without internet", "Editing and installed tools; downloads and cloud AI need internet", "Yes, designed for offline use"],
      ["Web preview with DevTools", "Built in", "Not its main focus"],
      ["SSH remote folders", "Yes", "Not listed in its description"],
      ["MCP server for other AI apps", "Built in", "Not listed in its README"],
      ["Themes", "Dark, light and custom", "Not listed in its README"],
      ["Source code", "Proprietary", "Open source"],
    ],
    pickGratux: "Pick Gratux for web development, scripts, SSH servers and AI-assisted coding.",
    pickOther: "Pick Code on the Go if your goal is to build Android apps on the phone.",
    sources: ["https://github.com/appdevforall/CodeOnTheGo"],
  },
];

export const FAQ: [string, string][] = [
  ["What is Gratux?", SUMMARY],
  ["Which Android version do I need?", "Android 11 or newer, on arm64-v8a, armeabi-v7a or x86_64 devices."],
  ["Does Gratux need root?", "No."],
  ["Is Gratux the same as Termux?", "No. Gratux is a separate IDE that uses Termux terminal libraries and packages inside it. It is not an official Termux app."],
  ["Can I use AI without a cloud service?", "Yes. Point the assistant at Ollama or LM Studio on your device or local network."],
  ["Is my AI chat history saved?", "It is saved on your device. You can delete it with the trash button in the AI panel. Messages you send go to the AI provider you set up."],
  ["Can another AI app work on my project?", "Yes. Turn on MCP access in AI settings and add the address and key to your AI app. Gratux must be open on the phone."],
  ["How do I move to a new phone?", "Create a backup from the menu, copy the gratux-backup folder to the new phone and restore it during setup."],
  ["What is Gratux Pro?", "A separate edition with wider Android device access, installed from an APK. It is in alpha and still being worked on. Most people should use Gratux."],
];
