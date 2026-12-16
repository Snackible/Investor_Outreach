"use client";

import { useMemo } from "react";
import { downloadCsv, fmtCr, fmtNum, PALETTE, toNumber, type PivotRow } from "@/lib/analysis";
import { useSheet } from "./useSheet";
import { Status } from "./Status";

const TARGET = 60_000_000;
const BANDS = [
  { label: "₹0–5L", min: 0, max: 500_000 },
  { label: "₹5–10L", min: 500_000, max: 1_000_000 },
  { label: "₹10–25L", min: 1_000_000, max: 2_500_000 },
  { label: "₹25L+", min: 2_500_000, max: Infinity },
];

export function Bridge() {
  const { data, error, loading, reload } = useSheet<{ data: PivotRow[] }>("getInvestorPivotData");
  const { investors, total, segments } = useMemo(() => {
    const ongoing = (data?.data ?? []).filter((r) => r.roundStatus?.toLowerCase() === "ongoing");
    const by: Record<string, { name: string; segment: string; shares: number; investment: number }> = {};
    for (const r of ongoing) {
      const e = (by[r.name] ??= { name: r.name, segment: r.group || "Other", shares: 0, investment: 0 });
      e.shares += parseFloat(String(r.shares)) || 0;
      e.investment += toNumber(r.investment);
    }
    const investors = Object.values(by).sort((a, b) => b.investment - a.investment);
    const total = investors.reduce((s, i) => s + i.investment, 0);
    const seg: Record<string, number> = {};
    for (const i of investors) seg[i.segment] = (seg[i.segment] ?? 0) + i.investment;
    return { investors, total, segments: Object.entries(seg).sort((a, b) => b[1] - a[1]) };
  }, [data]);

  const csv = () =>
    downloadCsv("bridge_round_investors.csv", [
      ["Investor", "Segment", "Shares", "Investment", "% of Round"],
      ...investors.map((i) => [i.name, i.segment, Math.round(i.shares), fmtCr(i.investment), ((i.investment / total) * 100).toFixed(2) + "%"]),
    ]);

  const counts = BANDS.map((b) => investors.filter((i) => i.investment >= b.min && i.investment < b.max).length);
  const maxCount = Math.max(1, ...counts);
  const top = investors[0];
  const pct = Math.min((total / TARGET) * 100, 100);
  let offset = 0;

  return (
    <div className="stack">
      <Status loading={loading} error={error} />
      {investors.length > 0 && (
        <>
          <div className="kpis">
            <div><small>Total raised</small><b className="hi">{fmtCr(total)}</b><em>Bridge Round · Ongoing</em></div>
            <div><small>Investors</small><b>{investors.length}</b><em>Unique shareholders</em></div>
            <div><small>Avg cheque</small><b>{fmtCr(total / investors.length)}</b><em>Per investor</em></div>
            <div><small>Largest cheque</small><b>{fmtCr(top.investment)}</b><em>{top.name}</em></div>
          </div>

          <div className="cols even">
            <section className="panel">
              <div className="panel-head">
                <h2>Raise progress &amp; cheque distribution</h2>
                <span>{Math.round((total / TARGET) * 100)}% of ₹6 Cr target</span>
              </div>
              <div className="meter big"><i style={{ width: `${pct}%` }} /></div>
              <p className="panel-foot">
                {fmtCr(total)} raised · {total >= TARGET ? `${fmtCr(total - TARGET)} above target` : `${fmtCr(TARGET - total)} to go`}
              </p>
              <h3 className="mini">Cheque size distribution</h3>
              {BANDS.map((b, i) => (
                <div className="score-row band" key={b.label}>
                  <span>{b.label}</span>
                  <i style={{ width: `${(counts[i] / maxCount) * 100}%`, ["--band" as string]: ["#3abca2", "#3abca2", "#fbae25", "#e35c25"][i] }} />
                  <b>{counts[i]}</b>
                </div>
              ))}
            </section>

            <section className="panel">
              <div className="panel-head">
                <h2>By segment</h2>
              </div>
              <div className="donut-row">
                <svg viewBox="0 0 120 120" className="donut" role="img" aria-label="Round split by segment">
                  <circle cx="60" cy="60" r="44" fill="none" stroke="var(--chip)" strokeWidth="20" />
                  {segments.map(([seg, v], i) => {
                    const len = (v / total) * 276.46;
                    const el = (
                      <circle key={seg} cx="60" cy="60" r="44" fill="none" stroke={PALETTE[i % PALETTE.length]} strokeWidth="20" strokeDasharray={`${len} ${276.46 - len}`} strokeDashoffset={-offset} transform="rotate(-90 60 60)" />
                    );
                    offset += len;
                    return el;
                  })}
                  <text x="60" y="58" textAnchor="middle" className="donut-n">{investors.length}</text>
                  <text x="60" y="73" textAnchor="middle" className="donut-l">investors</text>
                </svg>
                <ul className="legend col">
                  {segments.map(([seg, v], i) => (
                    <li key={seg}>
                      <i style={{ background: PALETTE[i % PALETTE.length] }} />
                      <span>{seg}</span>
                      <span className="muted">{Math.round((v / total) * 100)}%</span>
                      <b>{fmtCr(v)}</b>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          <section className="panel">
            <div className="panel-head">
              <h2>All investors · Bridge Round</h2>
              <span>
                <button type="button" className="btn btn-line" onClick={reload}>Refresh</button>{" "}
                <button type="button" className="btn btn-line" onClick={csv}>Download CSV</button>
              </span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Investor</th>
                    <th className="num">Shares</th>
                    <th className="num">Investment</th>
                    <th>% of round</th>
                  </tr>
                </thead>
                <tbody>
                  {investors.map((i) => (
                    <tr key={i.name}>
                      <td><b>{i.name}</b></td>
                      <td className="num">{fmtNum(i.shares)}</td>
                      <td className="num">{fmtCr(i.investment)}</td>
                      <td>
                        <span className="own">
                          <span className="meter"><i style={{ width: `${(i.investment / investors[0].investment) * 100}%` }} /></span>
                          {((i.investment / total) * 100).toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
