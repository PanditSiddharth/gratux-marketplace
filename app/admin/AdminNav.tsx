"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links: { href: string; label: string }[] = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin#apps", label: "Android apps" },
  { href: "/admin/submissions", label: "Submissions" },
  { href: "/apps", label: "Public apps" },
  { href: "/", label: "Public extensions" },
];

export function AdminNav() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin/login")) return null;

  return (
    <nav className="container" aria-label="Admin pages">
      <div className="row" style={{ flexWrap: "wrap", gap: 16, paddingTop: 12 }}>
        {links.map(({ href, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              style={{ fontWeight: active ? 700 : 400, textDecoration: active ? "underline" : "none" }}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
