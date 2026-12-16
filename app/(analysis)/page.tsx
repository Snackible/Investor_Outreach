import { AnalysisTabs } from "@/components/analysis/AnalysisTabs";

export default async function Analysis({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return <AnalysisTabs initial={tab ?? ""} />;
}
