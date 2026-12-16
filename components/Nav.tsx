"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const OUTREACH = [
  { href: "/overview", label: "Overview" },
  { href: "/check", label: "Check a list" },
  { href: "/campaigns", label: "Campaigns" },
  { href: "/pipeline", label: "Pipeline" },
  { href: "/contacts", label: "Contacts" },
  { href: "/staged", label: "Staged" },
];

export function Nav() {
  const path = usePathname();
  const mode = path === "/" ? "analysis" : "outreach";
  return (
    <>
      <div className="modes" data-mode={mode} role="group" aria-label="Section">
        <span className="thumb" aria-hidden />
        <Link href="/" aria-current={mode === "analysis" ? "page" : undefined}>
          Analysis
        </Link>
        <Link href="/overview" aria-current={mode === "outreach" ? "page" : undefined}>
          Outreach
        </Link>
      </div>
      {mode === "outreach" && (
        <nav className="nav" aria-label="Outreach">
          {OUTREACH.map((l) => (
            <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
