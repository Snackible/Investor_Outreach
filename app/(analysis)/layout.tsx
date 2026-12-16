import { requireSession } from "@/lib/auth";
import { Topbar } from "@/components/Topbar";

export const dynamic = "force-dynamic";

// Analysis loads no outreach sheets or database, so it opens straight away.
export default async function AnalysisLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  return (
    <div data-section="analysis">
      <Topbar name={session.name} />
      <main className="page">{children}</main>
    </div>
  );
}
