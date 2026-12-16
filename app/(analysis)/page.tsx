import { AnalysisTabs } from "@/components/analysis/AnalysisTabs";

export default async function Analysis({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Analysis</h1>
          <p>Cap table, funding history and allotments. Outreach is next door.</p>
        </div>
      </div>
      <AnalysisTabs initial={tab ?? ""} />
    </>
  );
}
