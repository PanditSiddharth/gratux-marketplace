/**
 * Single list of every documentation page. Everything that shows the structure of the docs reads it:
 *  - DocsNav (the dropdown bar above every docs page),
 *  - the "All documentation" hub on /docs,
 *  - DocsPager (previous / next / related links under every docs page).
 *
 * A new page is added in ONE place: add an entry here, in reading order. The order of DOCS is the reading
 * order and the entries of one group stay together.
 *
 * Rule for the content itself: every fact lives on exactly one page. Other pages link to it instead of
 * repeating it (`related` below, plus inline links). Where the facts live:
 *  - quick start -> /docs; manifest and permissions -> /docs/manifest; publishing -> /docs/publish
 *  - manifest fields -> /docs/reference; API and built-in commands -> /docs/reference/api
 *  - limits and security model -> /docs/reference/limits
 *  - gratux.pro API -> /docs/pro/api (+ /data, /device)
 *  - pro.* permissions -> /docs/pro; Pro updates and APK build -> /docs/pro/build
 *  - gratux commands -> /docs/cli; pro commands -> /docs/cli/pro; permission names -> /docs/cli/permissions
 */
export type DocGroup = "Build extensions" | "Gratux Pro" | "Using Gratux";

export type DocEntry = {
  href: string;
  title: string;
  summary: string;
  group: DocGroup;
  /** Pages that continue this topic, shown under the page. Only hrefs of other entries. */
  related: string[];
};

export const DOCS: DocEntry[] = [
  {
    href: "/docs",
    title: "SDK guide",
    summary: "Quick start: make your first extension.",
    group: "Build extensions",
    related: ["/docs/reference", "/docs/preview", "/docs/pro"],
  },
  {
    href: "/docs/examples",
    title: "Examples",
    summary: "Ready extensions to copy and change.",
    group: "Build extensions",
    related: ["/docs", "/docs/manifest"],
  },
  {
    href: "/docs/manifest",
    title: "Manifest and permissions",
    summary: "gratux.json and how to ask for access.",
    group: "Build extensions",
    related: ["/docs/reference", "/docs/publish"],
  },
  {
    href: "/docs/publish",
    title: "Build and publish",
    summary: "Package, install and submit an extension.",
    group: "Build extensions",
    related: ["/docs", "/docs/reference/limits"],
  },
  {
    href: "/docs/reference",
    title: "SDK reference",
    summary: "Every manifest field.",
    group: "Build extensions",
    related: ["/docs", "/docs/pro/api", "/docs/ide"],
  },
  {
    href: "/docs/reference/api",
    title: "API and commands",
    summary: "API modules, built-in commands and widgets.",
    group: "Build extensions",
    related: ["/docs/reference", "/docs/examples"],
  },
  {
    href: "/docs/reference/limits",
    title: "Limits and security",
    summary: "Packaging rules, limits and security model.",
    group: "Build extensions",
    related: ["/docs/publish", "/docs/reference"],
  },
  {
    href: "/docs/preview",
    title: "Preview panel",
    summary: "Test HTML, CSS and JS with device emulation and live reload.",
    group: "Build extensions",
    related: ["/docs", "/docs/cli", "/docs/ide"],
  },
  {
    href: "/docs/pro",
    title: "Pro overview",
    summary: "What Gratux Pro is, pro.* permissions and how a call is checked.",
    group: "Gratux Pro",
    related: ["/docs/pro/api", "/docs/engine", "/docs/cli", "/docs/play-protect"],
  },
  {
    href: "/docs/pro/build",
    title: "Build and update Pro",
    summary: "Updates, the Pro APK and troubleshooting.",
    group: "Gratux Pro",
    related: ["/docs/pro", "/docs/play-protect"],
  },
  {
    href: "/docs/pro/api",
    title: "Pro API",
    summary: "Basics of the gratux.pro extension API, with an example.",
    group: "Gratux Pro",
    related: ["/docs/pro", "/docs/cli", "/docs/reference"],
  },
  {
    href: "/docs/pro/api/data",
    title: "Pro API: data and apps",
    summary: "Messages, calendar, notifications, apps and files.",
    group: "Gratux Pro",
    related: ["/docs/pro/api", "/docs/pro/api/device"],
  },
  {
    href: "/docs/pro/api/device",
    title: "Pro API: device control",
    summary: "Screen, system, shell, camera and hardware.",
    group: "Gratux Pro",
    related: ["/docs/pro/api", "/docs/pro/api/data"],
  },
  {
    href: "/docs/engine",
    title: "Kotlin engine",
    summary: "Write Kotlin on the phone and run it inside Gratux Pro: scripts, modules, approvals and fixes.",
    group: "Gratux Pro",
    related: ["/docs/pro", "/docs/cli", "/docs/pro/api"],
  },
  {
    href: "/docs/cli",
    title: "Commands",
    summary: "The gratux terminal commands, group by group.",
    group: "Gratux Pro",
    related: ["/docs/pro", "/docs/engine", "/docs/ide"],
  },
  {
    href: "/docs/cli/pro",
    title: "pro commands",
    summary: "The pro terminal commands of Gratux Pro.",
    group: "Gratux Pro",
    related: ["/docs/cli", "/docs/cli/permissions"],
  },
  {
    href: "/docs/cli/permissions",
    title: "Permission names",
    summary: "Names for pro perm, and scripting.",
    group: "Gratux Pro",
    related: ["/docs/cli/pro", "/docs/pro"],
  },
  {
    href: "/docs/terminal",
    title: "Terminal commands",
    summary: "gratux-* commands to use Android features from the Gratux terminal.",
    group: "Using Gratux",
    related: ["/docs/ide", "/docs/preview"],
  },
  {
    href: "/docs/ide",
    title: "IDE guide",
    summary: "Quick bar, menu, Git, SSH, what works and what is still missing.",
    group: "Using Gratux",
    related: ["/docs/terminal", "/docs/cli", "/docs/preview"],
  },
  {
    href: "/docs/ide/git",
    title: "Git and SSH",
    summary: "Version control and remote servers.",
    group: "Using Gratux",
    related: ["/docs/ide", "/docs/terminal"],
  },
  {
    href: "/docs/ide/help",
    title: "IDE troubleshooting",
    summary: "What works, what is missing and common fixes.",
    group: "Using Gratux",
    related: ["/docs/ide", "/docs/play-protect"],
  },
  {
    href: "/docs/mcp",
    title: "MCP, themes and backup",
    summary: "Connect other AI apps, change the theme, back up and restore.",
    group: "Using Gratux",
    related: ["/docs/ide", "/docs/reference/api"],
  },
  {
    href: "/docs/play-protect",
    title: "Play Protect",
    summary: "Install a sideloaded app such as Gratux Pro without Play Protect getting in the way.",
    group: "Using Gratux",
    related: ["/docs/pro", "/docs/ide"],
  },
];

export const DOC_GROUPS: DocGroup[] = ["Build extensions", "Gratux Pro", "Using Gratux"];

/** `short` is the label in the docs bar on phones, `blurb` is the line under the group name on the /docs hub. */
export const GROUP_INFO: Record<DocGroup, { short: string; blurb: string }> = {
  "Build extensions": {
    short: "Build",
    blurb: "Write, test and publish an extension. Read these in order: guide, reference, preview.",
  },
  "Gratux Pro": {
    short: "Pro",
    blurb: "The unrestricted build: extra permissions, the pro API, a Kotlin engine and the terminal commands.",
  },
  "Using Gratux": {
    short: "Use",
    blurb: "Use the app itself: the terminal, the IDE and how to install a sideloaded APK.",
  },
};

/** The entry whose href is the longest prefix of the path (so /docs/pro/api does not also light up /docs/pro). */
export function activeDoc(pathname: string): DocEntry | undefined {
  return DOCS.filter((d) => pathname === d.href || pathname.startsWith(d.href + "/")).sort(
    (a, b) => b.href.length - a.href.length,
  )[0];
}

export function docByHref(href: string): DocEntry | undefined {
  return DOCS.find((d) => d.href === href);
}
