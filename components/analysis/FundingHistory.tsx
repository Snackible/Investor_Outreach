"use client";

import { useMemo, useState } from "react";
import { fmtCr, fmtInr, fmtNum, PALETTE, type FundingRound, type FundingRow } from "@/lib/analysis";
import { useSheet } from "./useSheet";
import { Status } from "./Status";

function Chart({ rows }: { rows: FundingRow[] }) {
  const { rounds, groups, grid, top, ticks } = useMemo(() => {
    const first: Record<string, number> = {};
    const byGroup: Record<string, number> = {};
    for (const r of rows) {
      if (!r.round) continue;
      const t = r.date ? new Date(r.date).getTime() : Infinity;
      if (first[r.round] === undefined || t < first[r.round]) first[r.round] = t;
      byGroup[r.group] = (byGroup[r.group] ?? 0) + r.investment;
    }
    const rounds = Object.keys(first).sort((a, b) => first[a] - first[b]);
    const groups = Object.keys(byGroup).sort((a, b) => byGroup[b] - byGroup[a]);
    const grid = rounds.map((rd) => groups.map((g) => rows.filter((r) => r.round === rd && r.group === g).reduce((s, r) => s + r.investment, 0)));
    const max = Math.max(1, ...grid.map((c) => c.reduce((a, b) => a + b, 0)));
    const unit = 10 ** Math.floor(Math.log10(max));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * unit / 2).find((st) => max / st <= 5) ?? unit;
    const top = Math.ceil(max / step) * step;
    const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
    return { rounds, groups, grid, top, ticks };
  }, [rows]);

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Capital raised per round by investor</h2>
      </div>
      <div className="legend">
        {groups.map((g, i) => (
          <span key={g}><i style={{ background: PALETTE[i % PALETTE.length] }} />{g}</span>
        ))}
      </div>
      <div className="chart-scroll">
        <div className="chart" style={{ minWidth: rounds.length * 78 + 56 }}>
          <div className="plot">
            <div className="ticks" aria-hidden>
              {ticks.map((t) => (
                <div key={t} style={{ bottom: `${(t / top) * 100}%` }}><span>{t ? fmtCr(t) : "0"}</span></div>
              ))}
            </div>
            <div className="bars" style={{ gridTemplateColumns: `repeat(${rounds.length}, minmax(0, 1fr))` }} role="img" aria-label="Stacked bars of capital raised per round, split by investor group">
              {rounds.map((rd, ci) => {
                const total = grid[ci].reduce((a, b) => a + b, 0);
                const h = (total / top) * 100;
                return (
                  <div className="barcol" key={rd}>
                    <b style={{ bottom: `calc(${h}% + 6px)` }}>{fmtCr(total)}</b>
                    <div className="bar" style={{ height: `${h}%` }}>
                      {groups.map((g, gi) =>
                        grid[ci][gi] > 0 ? <span key={g} title={`${g}: ${fmtCr(grid[ci][gi])}`} style={{ flexGrow: grid[ci][gi], background: PALETTE[gi % PALETTE.length] }} /> : null,
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="xlabels" style={{ gridTemplateColumns: `repeat(${rounds.length}, minmax(0, 1fr))` }}>
            {rounds.map((rd) => (
              <small key={rd} title={rd}>{rd}</small>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Drill({ rows }: { rows: FundingRow[] }) {
  const [round, setRound] = useState("All");
  const [year, setYear] = useState("All");
  const rounds = useMemo(() => {
    const first: Record<string, number> = {};
    for (const r of rows) if (r.round) first[r.round] = Math.min(first[r.round] ?? Infinity, r.date ? new Date(r.date).getTime() : Infinity);
    return Object.keys(first).sort((a, b) => first[a] - first[b]);
  }, [rows]);
  const years = useMemo(() => [...new Set(rows.map((r) => String(r.year ?? "")).filter(Boolean))].sort(), [rows]);
  const shown = rows.filter((r) => (round !== "All" ? r.round === round : year === "All" || String(r.year) === year));
  const amount = shown.reduce((s, r) => s + r.investment, 0);
  const shares = shown.reduce((s, r) => s + r.shares, 0);

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Funding rounds summary</h2>
      </div>
      <div className="filters" role="group" aria-label="Round">
        {["All", ...rounds].map((r) => (
          <button key={r} type="button" className="chip" aria-pressed={round === r} onClick={() => { setRound(r); setYear("All"); }}>{r}</button>
        ))}
      </div>
      <div className="filters" role="group" aria-label="Year">
        {["All", ...years].map((y) => (
          <button key={y} type="button" className="chip" aria-pressed={year === y} onClick={() => { setYear(y); setRound("All"); }}>{y}</button>
        ))}
      </div>
      <div className="kpis three">
        <div><small>Total invested</small><b>{fmtCr(amount)}</b></div>
        <div><small>Total shares</small><b>{fmtNum(shares)}</b></div>
        <div><small>Investors in view</small><b>{shown.length}</b></div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Investor</th>
              <th>Group</th>
              <th>Round</th>
              <th className="num">Date</th>
              <th className="num">Amount</th>
              <th className="num">Shares</th>
              <th className="num">Price/share</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => (
              <tr key={i}>
                <td>{r.name}</td>
                <td className="muted">{r.group}</td>
                <td className="muted">{r.round}</td>
                <td className="num muted">{r.date || r.year || "–"}</td>
                <td className="num">{fmtCr(r.investment)}</td>
                <td className="num">{fmtNum(r.shares)}</td>
                <td className="num">{fmtInr(r.sharePrice)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Total</td>
              <td /><td /><td />
              <td className="num">{fmtCr(amount)}</td>
              <td className="num">{fmtNum(shares)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}

function Summary() {
  const { data, error, loading } = useSheet<{ data: FundingRound[]; currentValuation?: string }>("getFundingHistorySheet");
  const rounds = data?.data ?? [];
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Funding history summary</h2>
        <span>
          Current round valuation <b className="figure">{data?.currentValuation || "–"}</b>
        </span>
      </div>
      <Status loading={loading} error={error} />
      {rounds.map((r) => {
        const amt = r.total ?? r.lines.reduce((s, l) => s + l.amount, 0);
        return (
          <dl className="round" key={`${r.srNo}-${r.name}`}>
            <dt>
              <span className="muted">{r.srNo}</span>
              <b>{r.name}</b>
              <span className="muted">{r.year}</span>
              <b className="figure">₹{amt.toFixed(2)} Cr</b>
            </dt>
            {r.lines.map((l) => (
              <dd key={l.label}><span className="muted">{l.label}</span><span>₹{l.amount.toFixed(2)} Cr</span></dd>
            ))}
            {r.valuation != null && <dd className="val"><span>Valuation</span><span>₹{r.valuation.toFixed(2)} Cr</span></dd>}
          </dl>
        );
      })}
    </section>
  );
}

const GROUP_TOTALS = [
  ["Early investors", "₹4.02 Cr", "6,769", "₹5,936"],
  ["MAVM Angels", "₹3.89 Cr", "3,083", "₹12,616"],
  ["1Crowd Angels", "₹4.10 Cr", "3,301", "₹12,419"],
  ["1 Funds (OIP)", "₹2.61 Cr", "2,305", "₹11,317"],
  ["Bikaji FO", "₹6.50 Cr", "3,993", "₹16,275"],
  ["Desai Brothers", "₹2.23 Cr", "1,803", "₹12,354"],
  ["Other angels", "₹5.44 Cr", "4,490", "₹12,124"],
  ["Latest round investors", "₹2.40 Cr", "2,647", "₹16,275"],
];

export function FundingHistory() {
  const { data, error, loading } = useSheet<{ data: FundingRow[] }>("getFundingHistoryData");
  const sheet = useSheet<{ currentValuation?: string }>("getFundingHistorySheet");
  const rows = data?.data ?? [];
  const closed = rows.filter((r) => !/bridge/i.test(r.round));
  const raised = closed.reduce((s, r) => s + r.investment, 0);
  const roundCount = new Set(closed.map((r) => r.round).filter(Boolean)).size;
  const years = closed.map((r) => Number(r.year)).filter(Boolean);
  const valuation = (sheet.data?.currentValuation || "INR 85 CR").replace(/^INR\s*/i, "₹").replace(/\s*\(.*\)/, "").replace(/ CR$/i, " Cr");
  return (
    <div className="stack">
      <div className="kpis two">
        <div><small>Total raised</small><b className="hi">{raised ? fmtCr(raised) : "–"}</b><em>Across {roundCount || "–"} rounds{years.length ? ` · ${Math.min(...years)}–${Math.max(...years)}` : ""}</em></div>
        <div><small>Current valuation</small><b>{valuation}</b><em>Pre-money · bridge round open</em></div>
      </div>
      <Status loading={loading} error={error} />
      {rows.length > 0 && (
        <>
          <div className="cols even">
            <Chart rows={rows} />
            <section className="panel">
              <div className="panel-head"><h2>Investor group totals</h2></div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Group</th><th className="num">Invested</th><th className="num">Shares</th><th className="num">Avg ₹/sh</th></tr>
                  </thead>
                  <tbody>
                    {GROUP_TOTALS.map((g) => (
                      <tr key={g[0]}><td>{g[0]}</td><td className="num">{g[1]}</td><td className="num">{g[2]}</td><td className="num">{g[3]}</td></tr>
                    ))}
                  </tbody>
                  <tfoot><tr><td>Total</td><td className="num">₹34.2 Cr</td><td className="num">44,701</td><td className="num">—</td></tr></tfoot>
                </table>
              </div>
            </section>
          </div>
          <Summary />
          <Drill rows={rows} />
        </>
      )}
    </div>
  );
}
