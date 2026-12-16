"use client";

import { useState } from "react";
import { CapTable } from "./CapTable";
import { FundingHistory } from "./FundingHistory";
import { Allotment } from "./Allotment";
import { Pivot } from "./Pivot";
import { Bridge } from "./Bridge";

export const TABS = [
  { id: "cap-table", label: "Cap Table" },
  { id: "funding", label: "Funding History" },
  { id: "allotment", label: "Share Allotment" },
  { id: "pivot", label: "Investor Pivot" },
  { id: "bridge", label: "Bridge Round" },
] as const;

export function AnalysisTabs({ initial }: { initial: string }) {
  const [tab, setTab] = useState(TABS.some((t) => t.id === initial) ? initial : "cap-table");
  const pick = (id: string) => {
    setTab(id);
    window.history.replaceState(null, "", id === "cap-table" ? "/" : `/?tab=${id}`);
  };
  return (
    <>
      <div className="seg-tabs" role="group" aria-label="Analysis view">
        {TABS.map((t) => (
          <button key={t.id} type="button" className="seg-tab" aria-pressed={tab === t.id} onClick={() => pick(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      {tab === "cap-table" && <CapTable />}
      {tab === "funding" && <FundingHistory />}
      {tab === "allotment" && <Allotment />}
      {tab === "pivot" && <Pivot />}
      {tab === "bridge" && <Bridge />}
    </>
  );
}
