/**
 * Single list of every documentation page. Everything that shows the structure of the docs reads it:
 *  - DocsNav (the bar above every docs page),
 *  - the "All documentation" hub on /docs,
 *  - DocsPager (previous / next / related links under every docs page).
 *
 * A new page is added in ONE place: add an entry here, in reading order. The order of DOCS is the reading
 * order and the entries of one group stay together.
 *
 * Rule for the content itself: every fact lives on exactly one page. Other pages link to it instead of
 * repeating it (`related` below, plus inline links). Where the facts live:
 *  - extension API modules, manifest fields, built-in IDE commands, limits, security model -> /docs/reference
 *  - quick start, manifest example, packaging and publishing                                -> /docs
 *  - the gratux.pro extension API                                                           -> /docs/pro/api
 *  - pro.* permissions, how a call is checked, updates, building the Pro APK                -> /docs/pro
 *  - the Kotlin engine (scripts, modules, approvals)                                        -> /docs/engine
 *  - the gratux and pro CLI commands and the Android permission names                       -> /docs/cli
 *  - the gratux-* terminal commands for Android features                                    -> /docs/terminal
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
    summary: "Quick start, manifest, permissions, packaging and publishing an extension.",
    group: "Build extensions",
    related: ["/docs/reference", "/docs/preview", "/docs/pro"],
  },
  {
    href: "/docs/reference",
    title: "SDK reference",
    summary: "Every manifest field, every API module, built-in commands, limits and the security model.",
    group: "Build extensions",
    related: ["/docs", "/docs/pro/api", "/docs/ide"],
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
    summary: "What Gratux Pro is, all pro.* permissions, how a call is checked, updates and building the APK.",
    group: "Gratux Pro",
    related: ["/docs/pro/api", "/docs/engine", "/docs/cli", "/docs/play-protect"],
  },
  {
    href: "/docs/pro/api",
    title: "Pro API",
    summary: "The gratux.pro extension API: every group and method, with the permission it needs.",
    group: "Gratux Pro",
    related: ["/docs/pro", "/docs/cli", "/docs/reference"],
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
    summary: "The gratux and pro terminal commands, group by group, with every permission name.",
    group: "Gratux Pro",
    related: ["/docs/pro", "/docs/engine", "/docs/ide"],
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
    href: "/docs/play-protect",
    title: "Play Protect",
    summary: "Install a sideloaded app such as Gratux Pro without Play Protect getting in the way.",
    group: "Using Gratux",
    related: ["/docs/pro", "/docs/ide"],
  },
];

export const DOC_GROUPS: DocGroup[] = ["Build extensions", "Gratux Pro", "Using Gratux"];

/** `short` is the label in the docs bar, `blurb` is the line under the group name on the /docs hub. */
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
