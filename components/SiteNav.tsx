"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS: [string, string][] = [
  ["/apps", "Apps"],
  ["/pro", "Gratux Pro"],
  ["/docs/cli", "Commands"],
  ["/docs", "SDK Docs"],
  ["/docs/pro", "Pro API"],
  ["/docs/engine", "Kotlin Engine"],
  ["/docs/preview", "Preview Panel"],
  ["/submit", "Submit"],
  ["/privacy", "Privacy"],
  ["/api/v1/registry", "Registry API"],
  ["/admin", "Admin"],
];

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close the mobile menu after navigating.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <Link href="/" className="brand">
          Gratux<span> Marketplace</span>
        </Link>
        <button
          type="button"
          className="nav-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-nav-links"
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden="true">{open ? "✕" : "☰"}</span>
        </button>
        <nav id="site-nav-links" className={open ? "nav-links open" : "nav-links"} aria-label="Main">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
