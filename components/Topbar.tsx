import Link from "next/link";
import { buildVersion } from "@/lib/env";
import { Nav } from "@/components/Nav";

export function Topbar({ name, bell }: { name: string; bell?: React.ReactNode }) {
  const version = buildVersion();
  return (
    <header className="topbar">
      <Link href="/" className="brand">
        <b>Investor</b>
        <span>Snackible</span>
      </Link>
      <Nav />
      <div className="topbar-end">
        {bell}
        <span className="who">{name}</span>
        {version && (
          <a className="build-version" href={`https://github.com/Snackible/Investor_Outreach/commit/${version.sha}`} target="_blank" rel="noreferrer" title={`Build ${version.sha}`}>
            v{version.short}
          </a>
        )}
        <form action="/api/logout" method="post">
          <button type="submit">Sign out</button>
        </form>
      </div>
    </header>
  );
}
