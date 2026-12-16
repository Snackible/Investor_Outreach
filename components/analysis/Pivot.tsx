"use client";

import { Fragment, useMemo, useState } from "react";
import { downloadCsv, fmtInr, fmtNum, toNumber, type PivotRow } from "@/lib/analysis";
import { useSheet } from "./useSheet";
import { Status } from "./Status";

type Row = Omit<PivotRow, "investment"> & { investment: number; year: string } & Record<string, unknown>;
type Agg = "sum" | "count" | "avg" | "min" | "max";
type Val = { field: string; agg: Agg };
type Zone = "rows" | "cols" | "vals" | "avail";
type State = { rows: string[]; cols: string[]; vals: Val[]; avail: string[] };

const FIELDS: Record<string, { label: string; categorical: boolean; numeric: boolean; fmt?: (v: number) => string }> = {
  group: { label: "Group", categorical: true, numeric: false },
  name: { label: "Investor", categorical: true, numeric: false },
  type: { label: "Type", categorical: true, numeric: false },
  round: { label: "Round", categorical: true, numeric: false },
  roundStatus: { label: "Round status", categorical: true, numeric: false },
  segment: { label: "Segment", categorical: true, numeric: false },
  sharePrice: { label: "Share price", categorical: true, numeric: true, fmt: fmtInr },
  date: { label: "Date", categorical: true, numeric: false },
  year: { label: "Year", categorical: true, numeric: false },
  shares: { label: "Shares", categorical: false, numeric: true, fmt: fmtNum },
  investment: { label: "Investment", categorical: false, numeric: true, fmt: fmtInr },
  pct: { label: "Ownership %", categorical: false, numeric: true, fmt: (v) => `${(v * 100).toFixed(2)}%` },
};
const AGGS: Agg[] = ["sum", "count", "avg", "min", "max"];

const INITIAL: State = {
  rows: ["group", "name"],
  cols: ["type"],
  vals: [{ field: "shares", agg: "sum" }, { field: "pct", agg: "sum" }],
  avail: ["segment", "round", "roundStatus", "sharePrice", "year", "date", "investment"],
};

const get = (r: Row, f: string) => r[f] as string | number | undefined;

function aggregate(rows: Row[], v: Val): number | string | null {
  if (!rows.length) return null;
  if (v.agg === "count") {
    if (v.field === "sharePrice") {
      const prices = [...new Set(rows.map((r) => r.sharePrice).filter((p) => p > 0))].sort((a, b) => a - b);
      return prices.length === 1 ? fmtInr(prices[0]) : `${prices.length} (${prices.map(fmtInr).join(" · ")})`;
    }
    return new Set(rows.map((r) => r.name)).size;
  }
  const nums = rows.map((r) => Number(get(r, v.field))).filter((n) => !isNaN(n));
  if (!nums.length) return null;
  if (v.agg === "sum") return nums.reduce((a, b) => a + b, 0);
  if (v.agg === "avg") return nums.reduce((a, b) => a + b, 0) / nums.length;
  return v.agg === "min" ? Math.min(...nums) : Math.max(...nums);
}

function show(v: number | string | null, spec: Val) {
  if (v == null) return "–";
  if (spec.agg === "count") return String(v);
  const f = FIELDS[spec.field].fmt;
  return f ? f(Number(v)) : String(v);
}

type Node = { key: string; label: string; data: Row[]; level: number };

export function Pivot() {
  const { data, error, loading } = useSheet<{ data: PivotRow[] }>("getInvestorPivotData");
  const [st, setSt] = useState<State>(INITIAL);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("");
  const [type, setType] = useState("");
  const [segment, setSegment] = useState("");
  const [over, setOver] = useState<Zone | null>(null);

  const raw = useMemo<Row[]>(() => (data?.data ?? []).map((r) => ({ ...r, investment: toNumber(r.investment), year: r.date ? r.date.slice(-4) : "" }) as Row), [data]);
  const opts = (k: "group" | "type" | "segment") => [...new Set(raw.map((r) => r[k]).filter(Boolean))].sort();
  const filtered = raw.filter((r) => {
    const s = search.toLowerCase();
    if (s && !r.name.toLowerCase().includes(s) && !r.group.toLowerCase().includes(s)) return false;
    return (!group || r.group === group) && (!type || r.type === type) && (!segment || r.segment === segment);
  });

  const investors = new Set(raw.map((r) => r.name)).size;
  const { rows, cols, vals } = st;

  const colCombos = useMemo(() => {
    if (!cols.length) return [[]] as string[][];
    return [...new Set(filtered.map((r) => cols.map((c) => get(r, c) || "–").join("||")))].sort().map((c) => c.split("||"));
  }, [filtered, cols]);

  const tree = useMemo(() => {
    const build = (rs: Row[], fields: string[], level: number, prefix: string): Node[] => {
      if (!fields.length) return [];
      const map = new Map<string, Row[]>();
      for (const r of rs) {
        const k = String(get(r, fields[0]) || "–");
        map.set(k, [...(map.get(k) ?? []), r]);
      }
      const out: Node[] = [];
      [...map.entries()]
        .sort((a, b) => b[1].reduce((s, r) => s + (r.shares || 0), 0) - a[1].reduce((s, r) => s + (r.shares || 0), 0))
        .forEach(([k, group]) => {
          const key = `${prefix}||${k}`;
          out.push({ key, label: k, data: group, level });
          if (fields.length > 1 && !collapsed[key]) out.push(...build(group, fields.slice(1), level + 1, key));
        });
      return out;
    };
    return rows.length ? build(filtered, rows, 0, "") : [{ key: "all", label: "All", data: filtered, level: 0 }];
  }, [filtered, rows, collapsed]);

  const cell = (subset: Row[], v: Val) => show(aggregate(subset, v), v);
  const inCombo = (data: Row[], combo: string[]) => data.filter((r) => cols.every((c, i) => String(get(r, c) || "–") === combo[i]));
  const labelOf = (f: string) => FIELDS[f].label;

  function drop(target: Zone, payload: { zone: Zone; idx: number; field: string }) {
    if (payload.zone === target) return;
    const next: State = { rows: [...st.rows], cols: [...st.cols], vals: [...st.vals], avail: [...st.avail] };
    (next[payload.zone] as unknown[]).splice(payload.idx, 1);
    if (target === "vals") next.vals.push({ field: payload.field, agg: FIELDS[payload.field].numeric && !FIELDS[payload.field].categorical ? "sum" : "count" });
    else next[target].push(payload.field);
    setSt(next);
  }
  function remove(zone: Zone, idx: number) {
    const next: State = { rows: [...st.rows], cols: [...st.cols], vals: [...st.vals], avail: [...st.avail] };
    const item = next[zone][idx];
    const field = typeof item === "string" ? item : item.field;
    (next[zone] as unknown[]).splice(idx, 1);
    if (!next.avail.includes(field)) next.avail.push(field);
    setSt(next);
  }
  const cycle = (idx: number) => {
    const vs = [...st.vals];
    vs[idx] = { ...vs[idx], agg: AGGS[(AGGS.indexOf(vs[idx].agg) + 1) % AGGS.length] };
    setSt({ ...st, vals: vs });
  };
  const reset = () => {
    setSt(INITIAL);
    setSearch("");
    setGroup("");
    setType("");
    setSegment("");
    setCollapsed({});
  };

  const csv = () =>
    downloadCsv("snackible_investor_pivot.csv", [
      ["Name", "Group", "Type", "Segment", "Share Price", "Date", "Shares", "Investment", "Ownership %"],
      ...filtered.map((r) => [r.name, r.group, r.type, r.segment, r.sharePrice, r.date, r.shares, r.investment, ((r.pct || 0) * 100).toFixed(4) + "%"]),
    ]);

  const zoneBox = (zone: Zone, title: string, hint?: string) => (
    <div
      className={`pv-zone${over === zone ? " over" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setOver(zone); }}
      onDragLeave={() => setOver(null)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(null);
        try { drop(zone, JSON.parse(e.dataTransfer.getData("text/plain"))); } catch {}
      }}
    >
      <small>{title}{hint && <span> {hint}</span>}</small>
      <div className="pv-pills">
        {st[zone].map((item, idx) => {
          const field = typeof item === "string" ? item : item.field;
          return (
            <span
              key={`${field}-${idx}`}
              className={`pv-pill ${zone}`}
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", JSON.stringify({ zone, idx, field }))}
            >
              {labelOf(field)}
              {typeof item !== "string" && (
                <button type="button" className="agg" title="Change how this is calculated" onClick={() => cycle(idx)}>{item.agg}</button>
              )}
              {zone !== "avail" && (
                <button type="button" className="x" aria-label={`Remove ${labelOf(field)}`} onClick={() => remove(zone, idx)}>×</button>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="stack">
      <div className="kpis">
        <div><small>Investors</small><b>{investors || "–"}</b><em>unique names</em></div>
        <div><small>Total shares</small><b>{fmtNum(raw.reduce((s, r) => s + r.shares, 0))}</b><em>all rows</em></div>
        <div><small>Groups</small><b>{opts("group").length || "–"}</b><em>investor groups</em></div>
        <div>
          <small>Shareholder limit</small>
          <b>{investors} / 200</b>
          <em><span className="meter"><i style={{ width: `${Math.min((investors / 200) * 100, 100)}%` }} /></span></em>
        </div>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Investor pivot</h2>
          <span>{raw.length ? `${raw.length} rows · live` : "live from the sheet"}</span>
        </div>
        <Status loading={loading} error={error} />
        {raw.length > 0 && (
          <>
            <div className="pv-builder">
              {zoneBox("rows", "Rows")}
              {zoneBox("cols", "Columns")}
              {zoneBox("vals", "Values", "· click a calculation to change it")}
              {zoneBox("avail", "Available fields")}
            </div>
            <div className="filters">
              <input className="inline-input" placeholder="Search…" aria-label="Search investors" value={search} onChange={(e) => setSearch(e.target.value)} />
              <select className="inline" aria-label="Group" value={group} onChange={(e) => setGroup(e.target.value)}>
                <option value="">All groups</option>
                {opts("group").map((o) => <option key={o}>{o}</option>)}
              </select>
              <select className="inline" aria-label="Type" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="">All types</option>
                {opts("type").map((o) => <option key={o}>{o}</option>)}
              </select>
              <select className="inline" aria-label="Segment" value={segment} onChange={(e) => setSegment(e.target.value)}>
                <option value="">All segments</option>
                {opts("segment").map((o) => <option key={o}>{o}</option>)}
              </select>
              <button type="button" className="btn btn-line" onClick={reset}>Reset</button>
              <button type="button" className="btn btn-line" onClick={csv}>Export CSV</button>
            </div>

            {!vals.length ? (
              <p className="empty muted">Drag at least one field into Values.</p>
            ) : (
              <div className="table-wrap pv-table">
                <table>
                  <thead>
                    <tr>
                      <th rowSpan={cols.length ? 2 : 1}>{rows.map(labelOf).join(" → ") || "–"}</th>
                      {cols.length > 0 &&
                        colCombos.map((c) => <th key={c.join("|")} className="num" colSpan={vals.length}>{c.join(" · ")}</th>)}
                      {cols.length > 0 ? (
                        <th className="num total" colSpan={vals.length}>Total</th>
                      ) : (
                        vals.map((v, i) => <th key={i} className="num">{labelOf(v.field)} <span className="agg-tag">{v.agg}</span></th>)
                      )}
                    </tr>
                    {cols.length > 0 && (
                      <tr>
                        {[...colCombos, null].map((c, ci) => (
                          <Fragment key={ci}>
                            {vals.map((v, i) => <th key={i} className={`num sub-head${c ? "" : " total"}`}>{labelOf(v.field)} <span className="agg-tag">{v.agg}</span></th>)}
                          </Fragment>
                        ))}
                      </tr>
                    )}
                  </thead>
                  <tbody>
                    {tree.map((n) => {
                      const canExpand = n.level < rows.length - 1;
                      return (
                        <tr key={n.key} className={`lvl-${Math.min(n.level, 2)}`}>
                          <td>
                            {canExpand && (
                              <button type="button" className="caret" aria-label={collapsed[n.key] ? "Expand" : "Collapse"} onClick={() => setCollapsed({ ...collapsed, [n.key]: !collapsed[n.key] })}>
                                {collapsed[n.key] ? "▸" : "▾"}
                              </button>
                            )}
                            {n.label}
                          </td>
                          {cols.length > 0 && colCombos.map((c) => vals.map((v, i) => <td key={`${c.join("|")}-${i}`} className="num">{cell(inCombo(n.data, c), v)}</td>))}
                          {vals.map((v, i) => <td key={`t${i}`} className="num total">{cell(n.data, v)}</td>)}
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td>Grand total</td>
                      {cols.length > 0 && colCombos.map((c) => vals.map((v, i) => <td key={`${c.join("|")}-${i}`} className="num">{cell(inCombo(filtered, c), v)}</td>))}
                      {vals.map((v, i) => <td key={`t${i}`} className="num">{cell(filtered, v)}</td>)}
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
            <p className="panel-foot">{filtered.length} rows · {new Set(filtered.map((r) => r.name)).size} investors · live from Investor SFT</p>
          </>
        )}
      </section>
    </div>
  );
}
