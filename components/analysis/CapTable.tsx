"use client";

import { useState } from "react";
import { dash, downloadCsv, PRE_MONEY, sumShares, type Share } from "@/lib/analysis";
import { useSheet } from "./useSheet";
import { Status } from "./Status";

type NewInvestor = { name: string; ord: number; classA: number; ccps: number; ccd: number; esop: number };

function Ownership({ pct }: { pct: number }) {
  return (
    <span className="own">
      <span className="meter"><i style={{ width: `${Math.min(pct, 100)}%` }} /></span>
      {pct.toFixed(2)}%
    </span>
  );
}

function PreMoney() {
  const grand = PRE_MONEY.reduce((s, r) => s + sumShares(r), 0);
  const tot = (k: "ord" | "classA" | "ccps" | "ccd") => PRE_MONEY.reduce((s, r) => s + r[k], 0);
  const csv = () =>
    downloadCsv("snackible_premoney_cap_table.csv", [
      ["Shareholder", "Ord. Equity", "Class A", "CCPS", "CCD", "Total Shares", "Ownership %"],
      ...PRE_MONEY.map((r) => [r.name, r.ord, r.classA, r.ccps, r.ccd, sumShares(r), ((sumShares(r) / grand) * 100).toFixed(2) + "%"]),
      ["Total", tot("ord"), tot("classA"), tot("ccps"), tot("ccd"), grand, "100.00%"],
    ]);
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Pre money cap table <span className="badge warn">Pre money</span></h2>
        <button type="button" className="btn btn-line" onClick={csv}>Download CSV</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Shareholder</th>
              <th className="num">Ord. equity</th>
              <th className="num">Class A</th>
              <th className="num">CCPS</th>
              <th className="num">CCD</th>
              <th className="num">Total shares</th>
              <th>Ownership</th>
            </tr>
          </thead>
          <tbody>
            {PRE_MONEY.map((r) => (
              <tr key={r.name}>
                <td>{r.name}</td>
                <td className="num">{dash(r.ord)}</td>
                <td className="num">{dash(r.classA)}</td>
                <td className="num">{dash(r.ccps)}</td>
                <td className="num">{dash(r.ccd)}</td>
                <td className="num">{sumShares(r).toLocaleString("en-IN")}</td>
                <td><Ownership pct={(sumShares(r) / grand) * 100} /></td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Total</td>
              <td className="num">{tot("ord").toLocaleString("en-IN")}</td>
              <td className="num">{tot("classA").toLocaleString("en-IN")}</td>
              <td className="num">{tot("ccps").toLocaleString("en-IN")}</td>
              <td className="num">{tot("ccd").toLocaleString("en-IN")}</td>
              <td className="num">{grand.toLocaleString("en-IN")}</td>
              <td>100.00%</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}

const NUM_FIELDS = ["ord", "classA", "ccps", "ccd", "esop"] as const;

function PostMoney() {
  const { data, error, loading } = useSheet<{ data: Share[] }>("getPostMoneyCapTable");
  const [abc, setAbc] = useState<NewInvestor>({ name: "New investor", ord: 0, classA: 0, ccps: 0, ccd: 0, esop: 0 });
  const rows = data?.data ?? [];
  const abcTotal = sumShares(abc);
  const grand = rows.reduce((s, r) => s + r.total!, 0) + abcTotal;
  const tot = (k: (typeof NUM_FIELDS)[number]) => rows.reduce((s, r) => s + (r[k] ?? 0), 0) + abc[k];
  const csv = () =>
    downloadCsv("snackible_post_money_cap_table.csv", [
      ["Shareholder", "Ord. Equity", "Class A", "CCPS", "CCD", "ESOP", "Total Shares", "Ownership %"],
      ...[...rows, { ...abc, total: abcTotal }].map((r) => [r.name, r.ord, r.classA, r.ccps, r.ccd, r.esop ?? 0, r.total ?? 0, grand ? (((r.total ?? 0) / grand) * 100).toFixed(2) + "%" : "0%"]),
      ["Total", tot("ord"), tot("classA"), tot("ccps"), tot("ccd"), tot("esop"), grand, "100.00%"],
    ]);

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Post money cap table <span className="badge">Live</span></h2>
        <span>Live from the sheet · edit the highlighted row to model a new investor</span>
      </div>
      <div className="filters">
        <button type="button" className="btn btn-line" onClick={csv} disabled={!rows.length}>Download CSV</button>
      </div>
      <Status loading={loading} error={error} />
      {rows.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Shareholder</th>
                <th className="num">Ord. equity</th>
                <th className="num">Class A</th>
                <th className="num">CCPS</th>
                <th className="num">CCD</th>
                <th className="num">ESOP</th>
                <th className="num">Total shares</th>
                <th>Ownership</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name}>
                  <td>{r.name}</td>
                  <td className="num">{dash(r.ord)}</td>
                  <td className="num">{dash(r.classA)}</td>
                  <td className="num">{dash(r.ccps)}</td>
                  <td className="num">{dash(r.ccd)}</td>
                  <td className="num">{dash(r.esop ?? 0)}</td>
                  <td className="num">{(r.total ?? 0).toLocaleString("en-IN")}</td>
                  <td><Ownership pct={grand ? ((r.total ?? 0) / grand) * 100 : 0} /></td>
                </tr>
              ))}
              <tr className="what-if">
                <td>
                  <input aria-label="New investor name" value={abc.name} onChange={(e) => setAbc({ ...abc, name: e.target.value || "New investor" })} />
                </td>
                {NUM_FIELDS.map((k) => (
                  <td className="num" key={k}>
                    <input
                      aria-label={`New investor ${k}`}
                      type="number"
                      min={0}
                      step={1}
                      placeholder="0"
                      value={abc[k] || ""}
                      onChange={(e) => setAbc({ ...abc, [k]: parseInt(e.target.value) || 0 })}
                    />
                  </td>
                ))}
                <td className="num">{abcTotal ? abcTotal.toLocaleString("en-IN") : "–"}</td>
                <td>{abcTotal ? <Ownership pct={grand ? (abcTotal / grand) * 100 : 0} /> : "–"}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                {NUM_FIELDS.map((k) => (
                  <td className="num" key={k}>{tot(k).toLocaleString("en-IN")}</td>
                ))}
                <td className="num">{grand.toLocaleString("en-IN")}</td>
                <td>100.00%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}

export function CapTable() {
  return (
    <div className="stack">
      <PreMoney />
      <PostMoney />
    </div>
  );
}
